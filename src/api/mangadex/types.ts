/** Raw MangaDex API shapes (only the fields the app uses). */

export type LocalizedString = Record<string, string>;

export type ContentRating = 'safe' | 'suggestive' | 'erotica' | 'pornographic';
export type MangaStatus = 'ongoing' | 'completed' | 'hiatus' | 'cancelled';
export type TagGroup = 'genre' | 'theme' | 'format' | 'content';

export interface Relationship<TType extends string = string, TAttributes = unknown> {
  id: string;
  type: TType;
  related?: string;
  attributes?: TAttributes;
}

export interface TagAttributes {
  name: LocalizedString;
  group: TagGroup;
}

export interface Tag {
  id: string;
  type: 'tag';
  attributes: TagAttributes;
}

export interface CoverArtAttributes {
  fileName: string;
  volume: string | null;
}

export interface PersonAttributes {
  name: string;
}

export interface ScanlationGroupAttributes {
  name: string;
}

export interface MangaAttributes {
  title: LocalizedString;
  altTitles: LocalizedString[];
  description: LocalizedString;
  links: Record<string, string> | null;
  originalLanguage: string;
  lastChapter: string | null;
  publicationDemographic: string | null;
  status: MangaStatus;
  year: number | null;
  contentRating: ContentRating;
  tags: Tag[];
  availableTranslatedLanguages: (string | null)[];
  latestUploadedChapter: string | null;
  updatedAt: string;
}

export interface MangaEntity {
  id: string;
  type: 'manga';
  attributes: MangaAttributes;
  relationships: Relationship[];
}

export interface ChapterAttributes {
  volume: string | null;
  chapter: string | null;
  title: string | null;
  translatedLanguage: string;
  externalUrl: string | null;
  pages: number;
  publishAt: string;
  readableAt: string;
}

export interface ChapterEntity {
  id: string;
  type: 'chapter';
  attributes: ChapterAttributes;
  relationships: Relationship[];
}

export interface EntityResponse<T> {
  result: 'ok';
  response: 'entity';
  data: T;
}

export interface CollectionResponse<T> {
  result: 'ok';
  response: 'collection';
  data: T[];
  limit: number;
  offset: number;
  total: number;
}

export interface AtHomeResponse {
  result: 'ok';
  baseUrl: string;
  chapter: {
    hash: string;
    data: string[];
    dataSaver: string[];
  };
}
