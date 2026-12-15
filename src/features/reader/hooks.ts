import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useEffect, useMemo, useRef } from 'react';

import { mangadex, type Chapter, type ImageQuality } from '@/api/mangadex';
import { useChapterList } from '@/features/catalog/hooks';

import { prefetchWindow } from './pagination';

export const readerKeys = {
  chapter: (id: string) => ['reader', 'chapter', id] as const,
  pages: (id: string, quality: ImageQuality) => ['reader', 'pages', id, quality] as const,
};

export function useChapter(chapterId: string, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: readerKeys.chapter(chapterId),
    queryFn: ({ signal }) => mangadex.getChapter(chapterId, signal),
    staleTime: 60 * 60 * 1000,
    enabled: options.enabled ?? true,
  });
}

/** MangaDex@Home URLs are short-lived: keep them for 10 minutes at most. */
export function useChapterPages(
  chapterId: string,
  quality: ImageQuality,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: readerKeys.pages(chapterId, quality),
    queryFn: ({ signal }) => mangadex.getChapterPages(chapterId, quality, signal),
    staleTime: 10 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    enabled: options.enabled ?? true,
  });
}

export interface AdjacentChapters {
  previous: Chapter | undefined;
  next: Chapter | undefined;
}

export function findAdjacent(chapters: Chapter[], chapterId: string): AdjacentChapters {
  const index = chapters.findIndex((c) => c.id === chapterId);
  if (index === -1) return { previous: undefined, next: undefined };
  return { previous: chapters[index - 1], next: chapters[index + 1] };
}

export function useAdjacentChapters(mangaId: string | null, chapterId: string): AdjacentChapters {
  const { chapters } = useChapterList(mangaId ?? '', { enabled: Boolean(mangaId) });
  return useMemo(() => findAdjacent(chapters, chapterId), [chapters, chapterId]);
}

/** Warms the image cache with the next pages. */
export function usePrefetchPages(urls: readonly string[] | undefined, currentPage: number, ahead = 4) {
  const done = useRef(new Set<string>());
  useEffect(() => {
    if (!urls?.length) return;
    const pending = prefetchWindow(urls, currentPage, ahead).filter((url) => !done.current.has(url));
    if (!pending.length) return;
    pending.forEach((url) => done.current.add(url));
    Image.prefetch(pending, 'memory-disk').catch(() => {
      pending.forEach((url) => done.current.delete(url));
    });
  }, [urls, currentPage, ahead]);
}
