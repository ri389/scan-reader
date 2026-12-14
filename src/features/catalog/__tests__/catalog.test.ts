import type { Chapter } from '@/api/mangadex';

import { filterChapters, isMangaBlocked } from '../blocklist';
import { formatChapterLabel, selectChapters } from '../chapters';
import { toSearchParams } from '../search';

const chapter = (id: string, number: string | null, language: string, groups = ['G']): Chapter => ({
  id,
  mangaId: 'm',
  number,
  volume: null,
  title: null,
  language,
  pages: 10,
  readableAt: `2024-01-0${id.length}T00:00:00Z`,
  groups: groups.map((name) => ({ id: name.toLowerCase(), name })),
  externalUrl: null,
});

describe('selectChapters', () => {
  const chapters = [
    chapter('a', '2', 'en'),
    chapter('b', '1', 'fr'),
    chapter('c', '1', 'en'),
    chapter('d', '10', 'en'),
    chapter('e', '2', 'fr'),
    chapter('f', '3', 'en'),
  ];

  it('prefers French and falls back to English per chapter, in numeric order', () => {
    expect(selectChapters(chapters, ['fr', 'en']).map((c) => c.id)).toEqual(['b', 'e', 'f', 'd']);
  });

  it('can prefer English', () => {
    expect(selectChapters(chapters, ['en', 'fr']).map((c) => c.id)).toEqual(['c', 'a', 'f', 'd']);
  });

  it('keeps unnumbered chapters', () => {
    expect(selectChapters([chapter('x', null, 'fr')], ['fr', 'en'])).toHaveLength(1);
  });
});

describe('blocklist', () => {
  const list = { mangaIds: ['m-blocked'], titles: ['Forbidden'], groupIds: ['g1'], groupNames: ['Bad Team'] };

  it('blocks series by id or title fragment', () => {
    expect(isMangaBlocked({ id: 'm-blocked', title: 'x' }, list)).toBe(true);
    expect(isMangaBlocked({ id: 'm', title: 'The forbidden tale' }, list)).toBe(true);
    expect(isMangaBlocked({ id: 'm', title: 'Allowed' }, list)).toBe(false);
  });

  it('hides chapters from blocked groups', () => {
    const items = [chapter('a', '1', 'fr', ['Bad team']), chapter('b', '1', 'fr', ['Good'])];
    expect(filterChapters(items, list).map((c) => c.id)).toEqual(['b']);
  });
});

describe('formatChapterLabel', () => {
  it('formats numbered chapters and oneshots', () => {
    expect(formatChapterLabel({ number: '12', volume: null, title: 'Retour' })).toBe('Chapitre 12 · Retour');
    expect(formatChapterLabel({ number: null, volume: null, title: null })).toBe('Oneshot');
  });
});

describe('toSearchParams', () => {
  it('maps filters to API params', () => {
    expect(
      toSearchParams('  naruto ', { language: 'all', status: ['ongoing'], tagIds: ['b', 'a'] }),
    ).toEqual({
      title: 'naruto',
      languages: ['fr', 'en'],
      status: ['ongoing'],
      includedTagIds: ['a', 'b'],
      order: 'relevance',
      limit: 30,
    });
  });

  it('orders by popularity without a title', () => {
    expect(toSearchParams('', { language: 'fr', status: [], tagIds: [] })).toMatchObject({
      title: undefined,
      languages: ['fr'],
      order: 'followedCount',
    });
  });
});
