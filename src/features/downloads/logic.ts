import type { Chapter } from '@/api/mangadex';
import type { DownloadRow, DownloadStatus } from '@/db/schema';
import { chapterNumberValue } from '@/features/catalog/chapters';
import type { ProgressMap } from '@/features/library/logic';

/** Pause between two pages of a chapter (MangaDex@Home etiquette). */
export const PAGE_PAUSE_MS = 150;
/** Pause between two chapters of a batch (the at-home endpoint allows 40 calls a minute). */
export const CHAPTER_PAUSE_MS = 1500;
/** Attempts per page before the chapter is marked as failed. */
export const PAGE_ATTEMPTS = 3;

/** File name of a page: zero-padded index plus the original extension. */
export function pageFileName(index: number, sourceUrl: string): string {
  const match = /\.(\w{2,5})(?:$|\?)/.exec(sourceUrl);
  const extension = match?.[1]?.toLowerCase() ?? 'jpg';
  return `${String(index + 1).padStart(3, '0')}.${extension}`;
}

/** Delay before retrying a page: 1s, 2s, 4s... */
export const retryDelay = (attempt: number) => 1000 * 2 ** attempt;

export function downloadRatio(row: Pick<DownloadRow, 'downloadedPages' | 'totalPages' | 'status'>): number {
  if (row.status === 'done') return 1;
  if (row.totalPages <= 0) return 0;
  return Math.min(1, row.downloadedPages / row.totalPages);
}

export const STATUS_LABELS: Record<DownloadStatus, string> = {
  queued: 'En attente',
  downloading: 'Téléchargement',
  paused: 'En pause',
  done: 'Téléchargé',
  error: 'Échec',
};

export function downloadStatusLabel(row: Pick<DownloadRow, 'status' | 'downloadedPages' | 'totalPages'>) {
  const pages = `${row.downloadedPages}/${row.totalPages} pages`;
  if (row.status === 'downloading' && row.totalPages > 0) return pages;
  if ((row.status === 'paused' || row.status === 'error') && row.downloadedPages > 0) {
    return `${STATUS_LABELS[row.status]} · ${pages}`;
  }
  return STATUS_LABELS[row.status];
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  const units = ['Ko', 'Mo', 'Go'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value.toLocaleString('fr-FR', { maximumFractionDigits: value < 10 ? 1 : 0 })} ${units[unit]}`;
}

export type BatchKind = 'unread' | 'next' | 'all';

/**
 * Chapters to download for a batch, skipping those already downloaded or queued
 * and external chapters (hosted outside MangaDex, no pages to fetch).
 */
export function selectBatch(
  kind: BatchKind,
  chapters: readonly Chapter[],
  progress: ProgressMap,
  known: ReadonlySet<string>,
  nextCount = 5,
): Chapter[] {
  const candidates = chapters.filter((chapter) => !chapter.externalUrl && !known.has(chapter.id));
  switch (kind) {
    case 'all':
      return candidates;
    case 'unread':
      return candidates.filter((chapter) => !progress[chapter.id]?.completed);
    case 'next': {
      // Chapters after the furthest finished one.
      let lastRead = -1;
      chapters.forEach((chapter, index) => {
        if (progress[chapter.id]?.completed) lastRead = index;
      });
      const after = new Set(chapters.slice(lastRead + 1).map((chapter) => chapter.id));
      return candidates.filter((chapter) => after.has(chapter.id)).slice(0, nextCount);
    }
  }
}

/** Rebuilds a Chapter from its download entry, for reading without network. */
export function chapterFromDownload(row: DownloadRow): Chapter {
  return {
    id: row.chapterId,
    mangaId: row.mangaId,
    number: row.chapterNumber,
    volume: row.chapterVolume,
    title: row.chapterTitle,
    language: row.language,
    pages: row.totalPages,
    readableAt: row.readableAt,
    groups: row.groups,
    externalUrl: null,
  };
}

/** Downloaded chapters of a series in reading order. */
export function sortDownloadedChapters(rows: readonly DownloadRow[]): DownloadRow[] {
  return [...rows].sort(
    (a, b) =>
      chapterNumberValue({ number: a.chapterNumber }) - chapterNumberValue({ number: b.chapterNumber }),
  );
}

export interface DownloadGroup {
  mangaId: string;
  title: string;
  coverUrl: string | null;
  rows: DownloadRow[];
  done: number;
  bytes: number;
  active: boolean;
}

/** Groups downloads per series, series with active downloads first, then by title. */
export function groupDownloads(rows: readonly DownloadRow[]): DownloadGroup[] {
  const groups = new Map<string, DownloadGroup>();
  for (const row of rows) {
    let group = groups.get(row.mangaId);
    if (!group) {
      group = {
        mangaId: row.mangaId,
        title: row.mangaTitle,
        coverUrl: row.coverUrl,
        rows: [],
        done: 0,
        bytes: 0,
        active: false,
      };
      groups.set(row.mangaId, group);
    }
    group.rows.push(row);
    group.bytes += row.bytes;
    if (row.status === 'done') group.done++;
    if (row.status === 'queued' || row.status === 'downloading') group.active = true;
  }
  return [...groups.values()]
    .map((group) => ({ ...group, rows: sortDownloadedChapters(group.rows) }))
    .sort(
      (a, b) =>
        Number(b.active) - Number(a.active) || a.title.localeCompare(b.title, 'fr', { sensitivity: 'base' }),
    );
}
