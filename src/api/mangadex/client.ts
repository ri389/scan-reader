import { Platform } from 'react-native';

import { createHttpClient, type HttpClient } from '../http';
import type { Chapter, ChapterPages, ImageQuality, Manga, TagModel } from './models';
import { pickLocalized, toChapter, toChapterPages, toManga } from './mappers';
import { buildQuery } from './query';
import type {
  AtHomeResponse,
  ChapterEntity,
  CollectionResponse,
  ContentRating,
  EntityResponse,
  MangaEntity,
  MangaStatus,
  Tag,
} from './types';

export const MANGADEX_API_URL = 'https://api.mangadex.org';

/** Content ratings shown in the app. Adult ratings are never requested. */
export const CONTENT_RATINGS: readonly ContentRating[] = ['safe', 'suggestive'];

const FEED_PAGE_SIZE = 500;
/** MangaDex refuses offset + limit above this value. */
const MAX_WINDOW = 10_000;

export interface MangaSearchParams {
  title?: string;
  /** Only series with chapters translated in one of these languages. */
  languages?: readonly string[];
  status?: readonly MangaStatus[];
  includedTagIds?: readonly string[];
  order?: 'relevance' | 'followedCount' | 'latestUploadedChapter' | 'createdAt';
  limit?: number;
  offset?: number;
}

export interface Page<T> {
  items: T[];
  total: number;
  offset: number;
  limit: number;
  nextOffset: number | null;
}

export function createMangaDexClient(http: HttpClient) {
  async function searchManga(
    params: MangaSearchParams,
    displayLanguages: readonly string[],
    signal?: AbortSignal,
  ): Promise<Page<Manga>> {
    const limit = params.limit ?? 20;
    const offset = params.offset ?? 0;
    const order = params.order ?? (params.title ? 'relevance' : 'followedCount');
    const query = buildQuery({
      title: params.title?.trim(),
      limit,
      offset,
      includes: ['cover_art'],
      contentRating: CONTENT_RATINGS,
      availableTranslatedLanguage: params.languages,
      status: params.status,
      includedTags: params.includedTagIds,
      includedTagsMode: params.includedTagIds?.length ? 'AND' : undefined,
      hasAvailableChapters: 'true',
      order: { [order]: 'desc' },
    });
    const res = await http.get<CollectionResponse<MangaEntity>>(`/manga${query}`, signal);
    const next = res.offset + res.data.length;
    return {
      items: res.data.map((entity) => toManga(entity, displayLanguages)),
      total: res.total,
      offset: res.offset,
      limit: res.limit,
      nextOffset: next < res.total && next + limit <= MAX_WINDOW && res.data.length > 0 ? next : null,
    };
  }

  async function getManga(id: string, displayLanguages: readonly string[], signal?: AbortSignal) {
    const query = buildQuery({ includes: ['cover_art', 'author', 'artist'] });
    const res = await http.get<EntityResponse<MangaEntity>>(`/manga/${id}${query}`, signal);
    return toManga(res.data, displayLanguages);
  }

  /** Fetches every readable chapter of a series in the given languages. */
  async function getMangaFeed(
    mangaId: string,
    languages: readonly string[],
    signal?: AbortSignal,
  ): Promise<Chapter[]> {
    const chapters: Chapter[] = [];
    for (let offset = 0; offset < MAX_WINDOW; offset += FEED_PAGE_SIZE) {
      const query = buildQuery({
        limit: FEED_PAGE_SIZE,
        offset,
        translatedLanguage: languages,
        includes: ['scanlation_group'],
        contentRating: CONTENT_RATINGS,
        includeExternalUrl: 0,
        includeEmptyPages: 0,
        includeFuturePublishAt: 0,
        order: { chapter: 'asc' },
      });
      const res = await http.get<CollectionResponse<ChapterEntity>>(
        `/manga/${mangaId}/feed${query}`,
        signal,
      );
      chapters.push(...res.data.map(toChapter));
      if (res.data.length < FEED_PAGE_SIZE || offset + FEED_PAGE_SIZE >= res.total) break;
    }
    return chapters;
  }

  async function getChapter(id: string, signal?: AbortSignal): Promise<Chapter> {
    const query = buildQuery({ includes: ['scanlation_group', 'manga'] });
    const res = await http.get<EntityResponse<ChapterEntity>>(`/chapter/${id}${query}`, signal);
    return toChapter(res.data);
  }

  async function getChapterPages(
    chapterId: string,
    quality: ImageQuality,
    signal?: AbortSignal,
  ): Promise<ChapterPages> {
    const res = await http.get<AtHomeResponse>(`/at-home/server/${chapterId}`, signal);
    return toChapterPages(chapterId, res, quality);
  }

  async function getTags(displayLanguages: readonly string[], signal?: AbortSignal): Promise<TagModel[]> {
    const res = await http.get<CollectionResponse<Tag>>('/manga/tag', signal);
    return res.data
      .map((tag) => ({
        id: tag.id,
        name: pickLocalized(tag.attributes.name, displayLanguages) ?? '',
        group: tag.attributes.group,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  return { searchManga, getManga, getMangaFeed, getChapter, getChapterPages, getTags };
}

export type MangaDexClient = ReturnType<typeof createMangaDexClient>;

export const mangadexHttp = createHttpClient({
  baseUrl: MANGADEX_API_URL,
  minIntervalMs: 250,
  // Browsers forbid overriding the User-Agent; native platforms identify the app.
  headers: Platform.OS === 'web' ? {} : { 'User-Agent': 'ScanReader/1.0' },
});

export const mangadex = createMangaDexClient(mangadexHttp);
