import { asc, eq, inArray, sql } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import { db } from '@/db/client';
import { type DownloadRow, downloads } from '@/db/schema';

import { groupDownloads } from './logic';

export function useDownloadGroups() {
  const { data, updatedAt } = useLiveQuery(db.select().from(downloads).orderBy(asc(downloads.createdAt)));
  const groups = useMemo(() => groupDownloads(data ?? []), [data]);
  const totals = useMemo(() => {
    const rows = data ?? [];
    return {
      bytes: rows.reduce((sum, row) => sum + row.bytes, 0),
      active: rows.filter((row) => row.status === 'queued' || row.status === 'downloading').length,
      paused: rows.filter((row) => row.status === 'paused' || row.status === 'error').length,
      done: rows.filter((row) => row.status === 'done').length,
    };
  }, [data]);
  return { groups, totals, isLoaded: updatedAt !== undefined };
}

/** Download entries of a series, keyed by chapter id. */
export function useMangaDownloads(mangaId: string): Readonly<Record<string, DownloadRow>> {
  const { data } = useLiveQuery(db.select().from(downloads).where(eq(downloads.mangaId, mangaId)), [mangaId]);
  return useMemo(() => Object.fromEntries((data ?? []).map((row) => [row.chapterId, row])), [data]);
}

export function useDownload(chapterId: string): DownloadRow | undefined {
  const { data } = useLiveQuery(
    db.select().from(downloads).where(eq(downloads.chapterId, chapterId)),
    [chapterId],
  );
  return data?.[0];
}

/** Number of chapters waiting or downloading (tab badge). */
export function useActiveDownloadCount(): number {
  const { data } = useLiveQuery(
    db
      .select({ count: sql<number>`count(*)` })
      .from(downloads)
      .where(inArray(downloads.status, ['queued', 'downloading'])),
  );
  return Number(data?.[0]?.count ?? 0);
}
