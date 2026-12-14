import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { mangadex, type MangaSearchParams } from '@/api/mangadex';
import { useLanguageOrder } from '@/features/settings/store';

import { filterChapters, filterManga } from './blocklist';
import { selectChapters } from './chapters';

export const catalogKeys = {
  all: ['catalog'] as const,
  home: (section: HomeSection, languages: readonly string[]) =>
    [...catalogKeys.all, 'home', section, languages] as const,
  search: (params: MangaSearchParams, languages: readonly string[]) =>
    [...catalogKeys.all, 'search', params, languages] as const,
  manga: (id: string, languages: readonly string[]) =>
    [...catalogKeys.all, 'manga', id, languages] as const,
  feed: (id: string) => [...catalogKeys.all, 'feed', id] as const,
  tags: (languages: readonly string[]) => [...catalogKeys.all, 'tags', languages] as const,
};

export type HomeSection = 'latest' | 'popular';

const HOME_ORDER: Record<HomeSection, MangaSearchParams['order']> = {
  latest: 'latestUploadedChapter',
  popular: 'followedCount',
};

/** Home carousels, limited to series translated in one of the app languages. */
export function useHomeSection(section: HomeSection) {
  const languages = useLanguageOrder();
  return useQuery({
    queryKey: catalogKeys.home(section, languages),
    queryFn: ({ signal }) =>
      mangadex.searchManga({ order: HOME_ORDER[section], languages, limit: 20 }, languages, signal),
    select: (page) => filterManga(page.items),
  });
}

export function useMangaSearch(params: Omit<MangaSearchParams, 'offset'>) {
  const languages = useLanguageOrder();
  const query = useInfiniteQuery({
    queryKey: catalogKeys.search(params, languages),
    queryFn: ({ pageParam, signal }) =>
      mangadex.searchManga({ ...params, offset: pageParam }, languages, signal),
    initialPageParam: 0,
    getNextPageParam: (last) => last.nextOffset ?? undefined,
    // Keep showing the previous results while a new search loads.
    placeholderData: keepPreviousData,
  });
  const items = useMemo(
    () => filterManga(query.data?.pages.flatMap((page) => page.items) ?? []),
    [query.data],
  );
  const total = query.data?.pages[0]?.total ?? 0;
  return { ...query, items, total };
}

export function useManga(id: string, options: { enabled?: boolean } = {}) {
  const languages = useLanguageOrder();
  return useQuery({
    queryKey: catalogKeys.manga(id, languages),
    queryFn: ({ signal }) => mangadex.getManga(id, languages, signal),
    enabled: options.enabled ?? true,
  });
}

/** All FR + EN chapters; the per-number language choice is done on the client. */
export function useChapterList(mangaId: string, options: { enabled?: boolean } = {}) {
  const languages = useLanguageOrder();
  const query = useQuery({
    queryKey: catalogKeys.feed(mangaId),
    queryFn: ({ signal }) => mangadex.getMangaFeed(mangaId, ['fr', 'en'], signal),
    enabled: options.enabled ?? true,
  });
  const chapters = useMemo(
    () => selectChapters(filterChapters(query.data ?? []), languages),
    [query.data, languages],
  );
  return { ...query, chapters };
}

export function useGenreTags() {
  const languages = useLanguageOrder();
  return useQuery({
    queryKey: catalogKeys.tags(languages),
    queryFn: ({ signal }) => mangadex.getTags(languages, signal),
    select: (tags) => tags.filter((tag) => tag.group === 'genre'),
    staleTime: 24 * 60 * 60 * 1000,
  });
}
