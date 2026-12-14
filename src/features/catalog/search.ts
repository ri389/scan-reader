import type { MangaSearchParams } from '@/api/mangadex';

import type { SearchFilterValues } from './components/SearchFilters';

export const DEFAULT_FILTERS: SearchFilterValues = { status: [], language: 'fr', tagIds: [] };

export function toSearchParams(
  title: string,
  filters: SearchFilterValues,
): Omit<MangaSearchParams, 'offset'> {
  const trimmed = title.trim();
  return {
    title: trimmed || undefined,
    languages: filters.language === 'all' ? ['fr', 'en'] : [filters.language],
    status: filters.status.length ? [...filters.status].sort() : undefined,
    includedTagIds: filters.tagIds.length ? [...filters.tagIds].sort() : undefined,
    order: trimmed ? 'relevance' : 'followedCount',
    limit: 30,
  };
}
