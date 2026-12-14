import type { Chapter, ChapterPages, ImageQuality, Manga, TagModel } from './models';
import type {
  AtHomeResponse,
  ChapterEntity,
  CoverArtAttributes,
  LocalizedString,
  MangaEntity,
  PersonAttributes,
  ScanlationGroupAttributes,
} from './types';

export const COVERS_BASE_URL = 'https://uploads.mangadex.org/covers';

export type CoverSize = 256 | 512 | 'original';

export function coverUrl(mangaId: string, fileName: string, size: CoverSize = 256): string {
  const suffix = size === 'original' ? '' : `.${size}.jpg`;
  return `${COVERS_BASE_URL}/${mangaId}/${fileName}${suffix}`;
}

/** Returns the first value matching the language preferences, then English, then anything. */
export function pickLocalized(
  value: LocalizedString | undefined | null,
  languages: readonly string[],
): string | undefined {
  if (!value) return undefined;
  for (const lang of [...languages, 'en']) {
    const text = value[lang];
    if (text) return text;
  }
  return Object.values(value).find(Boolean);
}

/** Strips the most common MangaDex markdown so descriptions read as plain text. */
export function cleanDescription(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // links
    .replace(/(\*\*|__|~~)(.*?)\1/g, '$2') // bold / strike
    .replace(/^\s*-{3,}\s*$/gm, '') // separators
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function relationshipsOf<T>(entity: { relationships: { type: string; attributes?: unknown }[] }, type: string) {
  return entity.relationships
    .filter((rel) => rel.type === type && rel.attributes)
    .map((rel) => rel.attributes as T);
}

function parseAnilistId(links: Record<string, string> | null): number | null {
  const raw = links?.al;
  if (!raw || !/^\d+$/.test(raw)) return null;
  return Number(raw);
}

export function toManga(entity: MangaEntity, languages: readonly string[]): Manga {
  const { attributes: a } = entity;
  // For each preferred language: main title first, then alternative titles.
  const localizedTitle = languages
    .map((lang) => a.title[lang] ?? a.altTitles.find((alt) => alt[lang])?.[lang])
    .find(Boolean);
  const cover = relationshipsOf<CoverArtAttributes>(entity, 'cover_art')[0];

  const tags: TagModel[] = a.tags.map((tag) => ({
    id: tag.id,
    name: pickLocalized(tag.attributes.name, languages) ?? '',
    group: tag.attributes.group,
  }));

  return {
    id: entity.id,
    title: localizedTitle ?? pickLocalized(a.title, languages) ?? 'Sans titre',
    description: cleanDescription(pickLocalized(a.description, languages) ?? ''),
    coverFileName: cover?.fileName ?? null,
    status: a.status,
    year: a.year,
    contentRating: a.contentRating,
    tags,
    authors: relationshipsOf<PersonAttributes>(entity, 'author').map((p) => p.name),
    artists: relationshipsOf<PersonAttributes>(entity, 'artist').map((p) => p.name),
    originalLanguage: a.originalLanguage,
    availableLanguages: a.availableTranslatedLanguages.filter((l): l is string => Boolean(l)),
    anilistId: parseAnilistId(a.links),
    lastChapter: a.lastChapter || null,
    latestUploadedChapterId: a.latestUploadedChapter,
  };
}

export function toChapter(entity: ChapterEntity): Chapter {
  const { attributes: a } = entity;
  return {
    id: entity.id,
    mangaId: entity.relationships.find((rel) => rel.type === 'manga')?.id ?? null,
    number: a.chapter,
    volume: a.volume,
    title: a.title || null,
    language: a.translatedLanguage,
    pages: a.pages,
    readableAt: a.readableAt,
    groups: entity.relationships
      .filter((rel) => rel.type === 'scanlation_group' && rel.attributes)
      .map((rel) => ({ id: rel.id, name: (rel.attributes as ScanlationGroupAttributes).name })),
    externalUrl: a.externalUrl,
  };
}

export function toChapterPages(
  chapterId: string,
  response: AtHomeResponse,
  quality: ImageQuality,
): ChapterPages {
  const files = quality === 'data-saver' ? response.chapter.dataSaver : response.chapter.data;
  const { baseUrl, chapter } = response;
  return {
    chapterId,
    baseUrl,
    hash: chapter.hash,
    quality,
    urls: files.map((file) => `${baseUrl}/${quality}/${chapter.hash}/${file}`),
  };
}
