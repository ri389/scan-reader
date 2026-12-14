import { cleanDescription, coverUrl, toChapter, toChapterPages, toManga } from '../mappers';
import { buildQuery } from '../query';
import type { ChapterEntity, MangaEntity } from '../types';

const mangaEntity: MangaEntity = {
  id: 'm1',
  type: 'manga',
  attributes: {
    title: { en: 'Solo Leveling' },
    altTitles: [{ ko: '나 혼자만 레벨업' }, { fr: 'Solo Leveling (FR)' }],
    description: { en: 'English text', fr: 'Un [chasseur](https://x.y) **faible**.' },
    links: { al: '105398', mal: '121496' },
    originalLanguage: 'ko',
    lastChapter: '',
    publicationDemographic: null,
    status: 'completed',
    year: 2018,
    contentRating: 'safe',
    tags: [{ id: 't1', type: 'tag', attributes: { name: { en: 'Action' }, group: 'genre' } }],
    availableTranslatedLanguages: ['fr', 'en', null],
    latestUploadedChapter: 'c9',
    updatedAt: '2024-01-01T00:00:00+00:00',
  },
  relationships: [
    { id: 'a1', type: 'author', attributes: { name: 'Chugong' } },
    { id: 'cv', type: 'cover_art', attributes: { fileName: 'cover.jpg', volume: null } },
  ],
};

describe('buildQuery', () => {
  it('serializes arrays, objects and skips empty values', () => {
    expect(
      buildQuery({
        title: 'one piece',
        includes: ['cover_art'],
        translatedLanguage: ['fr', 'en'],
        order: { chapter: 'asc' },
        status: undefined,
        empty: '',
      }),
    ).toBe(
      '?title=one%20piece&includes[]=cover_art&translatedLanguage[]=fr&translatedLanguage[]=en&order[chapter]=asc',
    );
  });

  it('returns an empty string without params', () => {
    expect(buildQuery({})).toBe('');
  });
});

describe('toManga', () => {
  it('prefers the requested language for title and description', () => {
    const manga = toManga(mangaEntity, ['fr', 'en']);
    expect(manga.title).toBe('Solo Leveling (FR)');
    expect(manga.description).toBe('Un chasseur faible.');
    expect(manga.anilistId).toBe(105398);
    expect(manga.coverFileName).toBe('cover.jpg');
    expect(manga.authors).toEqual(['Chugong']);
    expect(manga.availableLanguages).toEqual(['fr', 'en']);
    expect(manga.lastChapter).toBeNull();
  });

  it('falls back to English', () => {
    const manga = toManga(mangaEntity, ['en']);
    expect(manga.title).toBe('Solo Leveling');
    expect(manga.description).toBe('English text');
  });

  it('ignores invalid AniList ids', () => {
    const entity = { ...mangaEntity, attributes: { ...mangaEntity.attributes, links: { al: 'abc' } } };
    expect(toManga(entity, ['fr']).anilistId).toBeNull();
  });
});

describe('toChapter / pages', () => {
  const chapterEntity: ChapterEntity = {
    id: 'c1',
    type: 'chapter',
    attributes: {
      volume: '1',
      chapter: '3.5',
      title: '',
      translatedLanguage: 'fr',
      externalUrl: null,
      pages: 20,
      publishAt: '2024-01-01T00:00:00+00:00',
      readableAt: '2024-01-01T00:00:00+00:00',
    },
    relationships: [
      { id: 'g1', type: 'scanlation_group', attributes: { name: 'Team FR' } },
      { id: 'm1', type: 'manga' },
    ],
  };

  it('maps groups and manga id', () => {
    expect(toChapter(chapterEntity)).toMatchObject({
      id: 'c1',
      mangaId: 'm1',
      number: '3.5',
      title: null,
      groups: [{ id: 'g1', name: 'Team FR' }],
    });
  });

  it('builds page urls for both qualities', () => {
    const response = {
      result: 'ok' as const,
      baseUrl: 'https://node.example',
      chapter: { hash: 'h', data: ['1.png'], dataSaver: ['1.jpg'] },
    };
    expect(toChapterPages('c1', response, 'data').urls).toEqual(['https://node.example/data/h/1.png']);
    expect(toChapterPages('c1', response, 'data-saver').urls).toEqual([
      'https://node.example/data-saver/h/1.jpg',
    ]);
  });
});

describe('helpers', () => {
  it('builds cover urls', () => {
    expect(coverUrl('m1', 'a.jpg')).toBe('https://uploads.mangadex.org/covers/m1/a.jpg.256.jpg');
    expect(coverUrl('m1', 'a.jpg', 'original')).toBe('https://uploads.mangadex.org/covers/m1/a.jpg');
  });

  it('cleans markdown separators', () => {
    expect(cleanDescription('Hello\n\n---\n\n\n\n__Links__')).toBe('Hello\n\nLinks');
  });
});
