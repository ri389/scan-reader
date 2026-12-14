import type { Chapter } from '@/api/mangadex';

const NO_NUMBER = Number.POSITIVE_INFINITY;

export function chapterNumberValue(chapter: Pick<Chapter, 'number'>): number {
  if (chapter.number === null) return NO_NUMBER;
  const value = Number.parseFloat(chapter.number);
  return Number.isNaN(value) ? NO_NUMBER : value;
}

/** Groups chapters by their number (oneshots / unnumbered stay separate). */
function chapterKey(chapter: Chapter): string {
  return chapter.number === null ? `id:${chapter.id}` : `n:${chapterNumberValue(chapter)}`;
}

export function sortChapters<T extends Chapter>(chapters: T[]): T[] {
  return [...chapters].sort(
    (a, b) =>
      chapterNumberValue(a) - chapterNumberValue(b) ||
      a.readableAt.localeCompare(b.readableAt),
  );
}

/**
 * For each chapter number, keeps the releases in the first language of
 * `languages` that has one (e.g. French, then English as a fallback).
 * Returned in ascending reading order.
 */
export function selectChapters(chapters: Chapter[], languages: readonly string[]): Chapter[] {
  const byKey = new Map<string, Chapter[]>();
  for (const chapter of chapters) {
    const key = chapterKey(chapter);
    byKey.set(key, [...(byKey.get(key) ?? []), chapter]);
  }

  const selected: Chapter[] = [];
  for (const releases of byKey.values()) {
    const language = languages.find((lang) => releases.some((c) => c.language === lang));
    if (language) selected.push(...releases.filter((c) => c.language === language));
  }
  return sortChapters(selected);
}

export function formatChapterLabel(chapter: Pick<Chapter, 'number' | 'volume' | 'title'>): string {
  const base = chapter.number === null ? 'Oneshot' : `Chapitre ${chapter.number}`;
  return chapter.title ? `${base} · ${chapter.title}` : base;
}

export function formatGroups(chapter: Pick<Chapter, 'groups'>): string {
  return chapter.groups.length ? chapter.groups.map((g) => g.name).join(', ') : 'Groupe inconnu';
}
