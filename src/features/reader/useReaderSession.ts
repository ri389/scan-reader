import { useCallback, useMemo, useState } from 'react';

import type { ImageQuality } from '@/api/mangadex';
import { chapterFromDownload, sortDownloadedChapters } from '@/features/downloads/logic';
import { downloadsOfManga, getDownload } from '@/features/downloads/repository';
import { pageUris } from '@/features/downloads/storage';
import { getChapterProgress, saveReadingPosition } from '@/features/library/repository';

import { findAdjacent, useAdjacentChapters, useChapter, useChapterPages, usePrefetchPages } from './hooks';
import { resumePage } from './pagination';

/** Finished download of the chapter, read once when the chapter opens. */
function useOfflineCopy(chapterId: string) {
  const [row] = useState(() => {
    const download = getDownload(chapterId);
    return download?.status === 'done' && download.files.length > 0 ? download : undefined;
  });
  return useMemo(() => {
    if (!row) return undefined;
    const siblings = sortDownloadedChapters(
      downloadsOfManga(row.mangaId).filter((other) => other.status === 'done'),
    ).map(chapterFromDownload);
    return {
      chapter: chapterFromDownload(row),
      urls: pageUris(row.chapterId, row.files),
      mangaTitle: row.mangaTitle,
      siblings,
    };
  }, [row]);
}

/**
 * Everything the reader screen needs for one chapter: metadata, page URLs,
 * neighbours, restored position, autosave and prefetching.
 * Downloaded chapters are read from local files, without network.
 */
export function useReaderSession(chapterId: string, quality: ImageQuality) {
  const offline = useOfflineCopy(chapterId);
  const chapter = useChapter(chapterId, { enabled: !offline });
  const pages = useChapterPages(chapterId, quality, { enabled: !offline });
  const chapterData = chapter.data ?? offline?.chapter;
  const mangaId = chapterData?.mangaId ?? null;
  const online = useAdjacentChapters(mangaId, chapterId);
  // Without network the feed is unavailable: navigate between downloaded chapters.
  const adjacent =
    online.previous || online.next || !offline ? online : findAdjacent(offline.siblings, chapterId);

  const urls = offline?.urls ?? pages.data?.urls;
  const pageCount = urls?.length ?? 0;
  // Snapshot of the saved position when the chapter was opened.
  const [saved] = useState(() => getChapterProgress(chapterId));
  const [currentPage, setPage] = useState<number | null>(null);
  const page = currentPage ?? (urls ? resumePage(saved, urls.length) : null);

  const chapterNumber = chapterData?.number ?? null;
  const onPageChange = useCallback(
    (nextPage: number) => {
      setPage(nextPage);
      if (pageCount === 0) return;
      saveReadingPosition(
        { id: chapterId, mangaId, number: chapterNumber },
        {
          page: Math.min(nextPage, pageCount - 1),
          pageCount,
          completed: nextPage >= pageCount - 1,
        },
      );
    },
    [chapterId, mangaId, chapterNumber, pageCount],
  );

  usePrefetchPages(offline ? undefined : urls, page ?? 0);

  const retry = useCallback(() => {
    void chapter.refetch();
    void pages.refetch();
  }, [chapter, pages]);

  const error = offline ? null : (chapter.error ?? pages.error);
  const loading = offline ? false : chapter.isPending || pages.isPending;

  return {
    chapter: chapterData,
    mangaTitle: offline?.mangaTitle,
    isOffline: Boolean(offline),
    urls,
    page: page ?? 0,
    previous: adjacent.previous,
    next: adjacent.next,
    error,
    isPending: !error && (loading || page === null),
    onPageChange,
    retry,
  };
}
