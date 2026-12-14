import { useCallback, useState } from 'react';

import type { ImageQuality } from '@/api/mangadex';

import { useAdjacentChapters, useChapter, useChapterPages, usePrefetchPages } from './hooks';
import { resumePage } from './pagination';
import { useReadingPositions } from './positionStore';

/**
 * Everything the reader screen needs for one chapter: metadata, page URLs,
 * neighbours, restored position, autosave and prefetching.
 */
export function useReaderSession(chapterId: string, quality: ImageQuality) {
  const chapter = useChapter(chapterId);
  const pages = useChapterPages(chapterId, quality);
  const mangaId = chapter.data?.mangaId ?? null;
  const { previous, next } = useAdjacentChapters(mangaId, chapterId);
  const save = useReadingPositions((s) => s.save);

  const urls = pages.data?.urls;
  const pageCount = urls?.length ?? 0;
  // Snapshot of the saved position when the chapter was opened.
  const [saved] = useState(() => useReadingPositions.getState().positions[chapterId]);
  const [currentPage, setPage] = useState<number | null>(null);
  const page = currentPage ?? (urls ? resumePage(saved, urls.length) : null);

  const onPageChange = useCallback(
    (nextPage: number) => {
      setPage(nextPage);
      if (pageCount === 0) return;
      save(chapterId, {
        mangaId,
        page: Math.min(nextPage, pageCount - 1),
        pageCount,
        completed: nextPage >= pageCount - 1,
      });
    },
    [chapterId, mangaId, pageCount, save],
  );

  usePrefetchPages(urls, page ?? 0);

  const retry = useCallback(() => {
    void chapter.refetch();
    void pages.refetch();
  }, [chapter, pages]);

  return {
    chapter: chapter.data,
    urls,
    page: page ?? 0,
    previous,
    next,
    error: chapter.error ?? pages.error,
    isPending: !(chapter.error ?? pages.error) && (chapter.isPending || pages.isPending || page === null),
    onPageChange,
    retry,
  };
}
