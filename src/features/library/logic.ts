import type { Chapter } from '@/api/mangadex';
import { chapterNumberValue } from '@/features/catalog/chapters';

/** Minimal reading state of a chapter, as stored in chapter_progress. */
export interface ProgressLike {
  page: number;
  pageCount: number;
  completed: boolean;
  updatedAt: number;
}

export type ProgressMap = Readonly<Record<string, ProgressLike>>;

export type LibrarySort = 'recent' | 'updates' | 'title';

export const LIBRARY_SORT_LABELS: Record<LibrarySort, string> = {
  recent: 'Récents',
  updates: 'Nouveautés',
  title: 'Titre',
};

export interface LibraryItem {
  mangaId: string;
  title: string;
  addedAt: number;
  lastReadAt: number | null;
  newChapterCount: number;
  latestChapterAt: number | null;
}

/** Chapters published after `since` that the user has not finished. */
export function countNewChapters(
  chapters: readonly Pick<Chapter, 'id' | 'readableAt'>[],
  since: number,
  progress: ProgressMap,
): number {
  return chapters.filter(
    (chapter) => Date.parse(chapter.readableAt) > since && !progress[chapter.id]?.completed,
  ).length;
}

/** Most recent publication date of a chapter list, in epoch ms. */
export function latestChapterTime(chapters: readonly Pick<Chapter, 'readableAt'>[]): number | null {
  let latest: number | null = null;
  for (const chapter of chapters) {
    const time = Date.parse(chapter.readableAt);
    if (!Number.isNaN(time) && (latest === null || time > latest)) latest = time;
  }
  return latest;
}

export function sortLibrary<T extends LibraryItem>(items: readonly T[], sort: LibrarySort): T[] {
  const copy = [...items];
  const byTitle = (a: T, b: T) => a.title.localeCompare(b.title, 'fr', { sensitivity: 'base' });
  switch (sort) {
    case 'title':
      return copy.sort(byTitle);
    case 'updates':
      return copy.sort(
        (a, b) =>
          b.newChapterCount - a.newChapterCount ||
          (b.latestChapterAt ?? 0) - (a.latestChapterAt ?? 0) ||
          byTitle(a, b),
      );
    case 'recent':
      return copy.sort(
        (a, b) => (b.lastReadAt ?? b.addedAt) - (a.lastReadAt ?? a.addedAt) || byTitle(a, b),
      );
  }
}

/** Chapters strictly before `chapter` in reading order (for "mark previous as read"). */
export function chaptersBefore<T extends Pick<Chapter, 'id' | 'number'>>(
  chapters: readonly T[],
  chapter: T,
): T[] {
  const index = chapters.findIndex((item) => item.id === chapter.id);
  if (index > 0) return chapters.slice(0, index);
  if (index === 0) return [];
  // Not in the list: fall back to the chapter number.
  const value = chapterNumberValue(chapter);
  return chapters.filter((item) => chapterNumberValue(item) < value);
}

export interface ReadingSummary {
  read: number;
  total: number;
  /** 0..1, for progress bars. */
  ratio: number;
}

export function readingSummary(readCount: number, total: number): ReadingSummary {
  const read = Math.min(readCount, total);
  return { read, total, ratio: total > 0 ? read / total : 0 };
}

const DAY_MS = 86_400_000;

/**
 * "Lu aujourd'hui", "Lu hier", "Lu il y a 3 jours"...
 * Hand-written: Hermes does not ship Intl.RelativeTimeFormat.
 */
export function formatLastRead(time: number | null, now = Date.now()): string {
  if (time === null) return 'Pas encore commencé';
  const startOfToday = new Date(now).setHours(0, 0, 0, 0);
  const days = Math.max(0, Math.ceil((startOfToday - time) / DAY_MS));
  if (days === 0) return 'Lu aujourd’hui';
  if (days === 1) return 'Lu hier';
  if (days < 7) return `Lu il y a ${days} jours`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return `Lu il y a ${weeks} semaine${weeks > 1 ? 's' : ''}`;
  }
  if (days < 365) return `Lu il y a ${Math.floor(days / 30)} mois`;
  const years = Math.floor(days / 365);
  return `Lu il y a ${years} an${years > 1 ? 's' : ''}`;
}

/** Short status of a chapter in lists: null when untouched. */
export function chapterProgressLabel(progress: ProgressLike | undefined): string | null {
  if (!progress) return null;
  if (progress.completed) return 'Lu';
  if (progress.pageCount <= 0) return null;
  return `Page ${progress.page + 1}/${progress.pageCount}`;
}

export interface ContinueItem {
  lastReadAt: number | null;
  readCount: number;
  chapterCount: number;
  newChapterCount: number;
}

/**
 * Series to show in the home "continue reading" row: started ones that still
 * have something to read, most recently read first.
 */
export function continueReading<T extends ContinueItem>(items: readonly T[], limit = 10): T[] {
  return items
    .filter(
      (item) =>
        item.lastReadAt !== null &&
        (item.newChapterCount > 0 || item.chapterCount === 0 || item.readCount < item.chapterCount),
    )
    .sort((a, b) => (b.lastReadAt ?? 0) - (a.lastReadAt ?? 0))
    .slice(0, limit);
}
