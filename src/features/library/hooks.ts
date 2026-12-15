import { useQueryClient } from '@tanstack/react-query';
import { desc, eq, sql } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useCallback, useMemo, useRef, useState } from 'react';

import { mangadex } from '@/api/mangadex';
import { db } from '@/db/client';
import { chapterProgress, library, type LibraryEntry } from '@/db/schema';
import { filterChapters } from '@/features/catalog/blocklist';
import { selectChapters } from '@/features/catalog/chapters';
import { catalogKeys } from '@/features/catalog/hooks';
import { useLanguageOrder } from '@/features/settings/store';

import { type LibrarySort, type ProgressMap, readingSummary, sortLibrary } from './logic';
import { applySeriesCheck } from './repository';

export interface LibraryRow extends LibraryEntry {
  readCount: number;
}

/** Followed series with their read count, kept in sync with the database. */
export function useLibrary(sort: LibrarySort) {
  const entries = useLiveQuery(db.select().from(library).orderBy(desc(library.addedAt)));
  const counts = useLiveQuery(
    db
      .select({
        mangaId: chapterProgress.mangaId,
        read: sql<number>`sum(${chapterProgress.completed})`,
        lastRead: sql<number | null>`max(${chapterProgress.updatedAt})`,
      })
      .from(chapterProgress)
      .groupBy(chapterProgress.mangaId),
  );

  const rows = useMemo(() => {
    const stats = new Map((counts.data ?? []).map((row) => [row.mangaId, row]));
    const merged: LibraryRow[] = (entries.data ?? []).map((entry) => {
      const stat = stats.get(entry.mangaId);
      return {
        ...entry,
        lastReadAt: entry.lastReadAt ?? stat?.lastRead ?? null,
        readCount: readingSummary(Number(stat?.read) || 0, entry.chapterCount).read,
      };
    });
    return sortLibrary(merged, sort);
  }, [entries.data, counts.data, sort]);

  return { rows, isLoaded: entries.updatedAt !== undefined, error: entries.error ?? counts.error };
}

export function useIsFollowed(mangaId: string): boolean {
  const { data } = useLiveQuery(
    db.select({ id: library.mangaId }).from(library).where(eq(library.mangaId, mangaId)),
    [mangaId],
  );
  return (data?.length ?? 0) > 0;
}

/** Reading state of every chapter of a series, keyed by chapter id. */
export function useMangaProgress(mangaId: string): ProgressMap {
  const { data } = useLiveQuery(
    db.select().from(chapterProgress).where(eq(chapterProgress.mangaId, mangaId)),
    [mangaId],
  );
  return useMemo(() => Object.fromEntries((data ?? []).map((row) => [row.chapterId, row])), [data]);
}

/** A series is checked again when its last check is older than this. */
const CHECK_INTERVAL_MS = 30 * 60 * 1000;
/** Pause between two series to stay well under the MangaDex rate limit. */
const PAUSE_BETWEEN_SERIES_MS = 600;

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Checks followed series for new chapters, one after the other with a pause.
 * `force` re-checks everything (pull to refresh); otherwise only stale entries.
 */
export function useLibraryRefresh() {
  const queryClient = useQueryClient();
  const languages = useLanguageOrder();
  const [isRefreshing, setRefreshing] = useState(false);
  const running = useRef(false);

  const refresh = useCallback(
    async (force = false) => {
      if (running.current) return;
      const now = Date.now();
      const due = db.select().from(library).all().filter(
        (entry) => force || entry.checkedAt === null || now - entry.checkedAt > CHECK_INTERVAL_MS,
      );
      if (due.length === 0) return;
      running.current = true;
      setRefreshing(true);
      try {
        for (const [index, entry] of due.entries()) {
          if (index > 0) await pause(PAUSE_BETWEEN_SERIES_MS);
          try {
            const feed = await queryClient.fetchQuery({
              queryKey: catalogKeys.feed(entry.mangaId),
              queryFn: ({ signal }) => mangadex.getMangaFeed(entry.mangaId, ['fr', 'en'], signal),
              staleTime: force ? 0 : CHECK_INTERVAL_MS,
            });
            applySeriesCheck(entry.mangaId, selectChapters(filterChapters(feed), languages));
          } catch {
            // One failing series must not stop the others.
          }
        }
      } finally {
        running.current = false;
        setRefreshing(false);
      }
    },
    [queryClient, languages],
  );

  return { refresh, isRefreshing };
}
