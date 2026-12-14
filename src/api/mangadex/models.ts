import type { ContentRating, MangaStatus, TagGroup } from './types';

/** App-level models, decoupled from the raw API payloads. */

export interface TagModel {
  id: string;
  name: string;
  group: TagGroup;
}

export interface Manga {
  id: string;
  title: string;
  description: string;
  coverFileName: string | null;
  status: MangaStatus;
  year: number | null;
  contentRating: ContentRating;
  tags: TagModel[];
  authors: string[];
  artists: string[];
  originalLanguage: string;
  availableLanguages: string[];
  anilistId: number | null;
  lastChapter: string | null;
  latestUploadedChapterId: string | null;
}

export interface ScanlationGroup {
  id: string;
  name: string;
}

export interface Chapter {
  id: string;
  mangaId: string | null;
  /** Chapter number as published ("12", "12.5"), null for oneshots. */
  number: string | null;
  volume: string | null;
  title: string | null;
  language: string;
  pages: number;
  readableAt: string;
  groups: ScanlationGroup[];
  externalUrl: string | null;
}

export type ImageQuality = 'data' | 'data-saver';

export interface ChapterPages {
  chapterId: string;
  baseUrl: string;
  hash: string;
  quality: ImageQuality;
  urls: string[];
}
