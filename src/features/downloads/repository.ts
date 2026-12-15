import { and, asc, eq, inArray, ne } from 'drizzle-orm';

import type { Chapter, ImageQuality } from '@/api/mangadex';
import { db } from '@/db/client';
import { type DownloadRow, type DownloadStatus, downloads } from '@/db/schema';

export interface SeriesInfo {
  mangaId: string;
  title: string;
  coverUrl: string | null;
}

/** Adds chapters to the queue; failed or paused ones are queued again, finished ones are kept. */
export function enqueueChapters(series: SeriesInfo, chapters: readonly Chapter[], quality: ImageQuality) {
  if (chapters.length === 0) return;
  const now = Date.now();
  db.transaction((tx) => {
    chapters.forEach((chapter, index) => {
      tx.insert(downloads)
        .values({
          chapterId: chapter.id,
          mangaId: series.mangaId,
          status: 'queued',
          totalPages: chapter.pages,
          mangaTitle: series.title,
          coverUrl: series.coverUrl,
          chapterNumber: chapter.number,
          chapterVolume: chapter.volume,
          chapterTitle: chapter.title,
          language: chapter.language,
          groups: chapter.groups,
          readableAt: chapter.readableAt,
          quality,
          // Keeps the chapter order inside a batch.
          createdAt: now + index,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: downloads.chapterId,
          set: { status: 'queued', error: null, updatedAt: now },
          setWhere: ne(downloads.status, 'done'),
        })
        .run();
    });
  });
}

export function getDownload(chapterId: string): DownloadRow | undefined {
  return db.select().from(downloads).where(eq(downloads.chapterId, chapterId)).get();
}

export function nextQueued(): DownloadRow | undefined {
  return db
    .select()
    .from(downloads)
    .where(eq(downloads.status, 'queued'))
    .orderBy(asc(downloads.createdAt))
    .limit(1)
    .get();
}

export function updateDownload(chapterId: string, patch: Partial<Omit<DownloadRow, 'chapterId'>>) {
  db.update(downloads)
    .set({ ...patch, updatedAt: Date.now() })
    .where(eq(downloads.chapterId, chapterId))
    .run();
}

export function setStatus(chapterIds: readonly string[], status: DownloadStatus, from: DownloadStatus[]) {
  if (chapterIds.length === 0) return;
  db.update(downloads)
    .set({ status, updatedAt: Date.now() })
    .where(and(inArray(downloads.chapterId, [...chapterIds]), inArray(downloads.status, from)))
    .run();
}

export function setAllStatus(status: DownloadStatus, from: DownloadStatus[]) {
  db.update(downloads)
    .set({ status, updatedAt: Date.now() })
    .where(inArray(downloads.status, from))
    .run();
}

export function removeDownloads(chapterIds: readonly string[]) {
  if (chapterIds.length === 0) return;
  db.delete(downloads).where(inArray(downloads.chapterId, [...chapterIds])).run();
}

export function downloadsOfManga(mangaId: string): DownloadRow[] {
  return db.select().from(downloads).where(eq(downloads.mangaId, mangaId)).all();
}

export function allDownloadIds(): string[] {
  return db.select({ id: downloads.chapterId }).from(downloads).all().map((row) => row.id);
}
