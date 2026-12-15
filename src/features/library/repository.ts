import { eq, inArray, sql } from 'drizzle-orm';

import type { Chapter, Manga } from '@/api/mangadex';
import { db } from '@/db/client';
import { chapterProgress, library } from '@/db/schema';

import { countNewChapters, latestChapterTime, type ProgressMap } from './logic';

type ChapterRef = Pick<Chapter, 'id' | 'mangaId' | 'number'>;

/** All writes to the library and progress tables go through here. */

export function followManga(manga: Manga, coverUrl: string | null, chapters: readonly Chapter[]) {
  const now = Date.now();
  // Chapters may have been read before following the series.
  const lastRead = db
    .select({ at: sql<number | null>`max(${chapterProgress.updatedAt})` })
    .from(chapterProgress)
    .where(eq(chapterProgress.mangaId, manga.id))
    .get();
  db.insert(library)
    .values({
      mangaId: manga.id,
      title: manga.title,
      coverUrl,
      status: manga.status,
      anilistId: manga.anilistId,
      addedAt: now,
      seenAt: now,
      lastReadAt: lastRead?.at ?? null,
      chapterCount: chapters.length,
      latestChapterAt: latestChapterTime(chapters),
      checkedAt: now,
    })
    .onConflictDoNothing()
    .run();
}

export function unfollowManga(mangaId: string) {
  db.delete(library).where(eq(library.mangaId, mangaId)).run();
}

/** The user looked at the series: refresh metadata and clear the "new" badge. */
export function markSeriesSeen(manga: Manga, coverUrl: string | null, chapters: readonly Chapter[]) {
  const now = Date.now();
  db.update(library)
    .set({
      title: manga.title,
      coverUrl,
      status: manga.status,
      anilistId: manga.anilistId,
      seenAt: now,
      chapterCount: chapters.length,
      newChapterCount: 0,
      latestChapterAt: latestChapterTime(chapters),
      checkedAt: now,
    })
    .where(eq(library.mangaId, manga.id))
    .run();
}

/** Stores the result of a background check of a followed series. */
export function applySeriesCheck(mangaId: string, chapters: readonly Chapter[]) {
  const entry = db.select().from(library).where(eq(library.mangaId, mangaId)).get();
  if (!entry) return;
  const progress = getMangaProgress(mangaId);
  db.update(library)
    .set({
      chapterCount: chapters.length,
      newChapterCount: countNewChapters(chapters, entry.seenAt, progress),
      latestChapterAt: latestChapterTime(chapters),
      checkedAt: Date.now(),
    })
    .where(eq(library.mangaId, mangaId))
    .run();
}

export function getChapterProgress(chapterId: string) {
  return db.select().from(chapterProgress).where(eq(chapterProgress.chapterId, chapterId)).get();
}

export function getMangaProgress(mangaId: string): ProgressMap {
  const rows = db.select().from(chapterProgress).where(eq(chapterProgress.mangaId, mangaId)).all();
  return Object.fromEntries(rows.map((row) => [row.chapterId, row]));
}

/** Saves the reader position. A finished chapter stays finished when re-read. */
export function saveReadingPosition(
  chapter: ChapterRef,
  position: { page: number; pageCount: number; completed: boolean },
) {
  const now = Date.now();
  db.insert(chapterProgress)
    .values({
      chapterId: chapter.id,
      mangaId: chapter.mangaId,
      chapterNumber: chapter.number,
      ...position,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: chapterProgress.chapterId,
      set: {
        mangaId: chapter.mangaId,
        chapterNumber: chapter.number,
        page: position.page,
        pageCount: position.pageCount,
        completed: sql`max(${chapterProgress.completed}, ${position.completed ? 1 : 0})`,
        updatedAt: now,
      },
    })
    .run();
  touchLastRead(chapter.mangaId, now);
}

/** Marks chapters as read or unread from the chapter list. */
export function setChaptersRead(chapters: readonly ChapterRef[], read: boolean) {
  if (chapters.length === 0) return;
  const now = Date.now();
  if (!read) {
    db.delete(chapterProgress)
      .where(inArray(chapterProgress.chapterId, chapters.map((chapter) => chapter.id)))
      .run();
    return;
  }
  db.transaction((tx) => {
    for (const chapter of chapters) {
      tx.insert(chapterProgress)
        .values({
          chapterId: chapter.id,
          mangaId: chapter.mangaId,
          chapterNumber: chapter.number,
          completed: true,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: chapterProgress.chapterId,
          set: { completed: true, updatedAt: now },
        })
        .run();
    }
  });
  touchLastRead(chapters[0]?.mangaId ?? null, now);
}

function touchLastRead(mangaId: string | null, now: number) {
  if (!mangaId) return;
  db.update(library).set({ lastReadAt: now }).where(eq(library.mangaId, mangaId)).run();
}

/** Imports reading positions saved by earlier versions (key/value storage). */
export function importLegacyPositions(
  positions: Record<string, { mangaId: string | null; page: number; pageCount: number; completed: boolean; updatedAt: number }>,
) {
  const entries = Object.entries(positions);
  if (entries.length === 0) return;
  db.transaction((tx) => {
    for (const [chapterId, position] of entries) {
      tx.insert(chapterProgress)
        .values({
          chapterId,
          mangaId: position.mangaId,
          page: position.page,
          pageCount: position.pageCount,
          completed: position.completed,
          updatedAt: position.updatedAt,
        })
        .onConflictDoNothing()
        .run();
    }
  });
}
