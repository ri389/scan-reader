import type { Chapter } from '@/api/mangadex';

import {
  listIndexToPage,
  pageToListIndex,
  prefetchWindow,
  resumePage,
  tapZone,
} from '../pagination';
import { prunePositions, type ReadingPosition } from '../positionStore';
import { pickResumeChapter } from '../resume';

const chapter = (id: string): Chapter => ({
  id,
  mangaId: 'm',
  number: id,
  volume: null,
  title: null,
  language: 'fr',
  pages: 10,
  readableAt: '2024-01-01T00:00:00Z',
  groups: [],
  externalUrl: null,
});

const position = (updatedAt: number, completed = false, page = 3): ReadingPosition => ({
  mangaId: 'm',
  page,
  pageCount: 10,
  completed,
  updatedAt,
});

describe('paged list mapping', () => {
  it('is the identity left-to-right', () => {
    expect(pageToListIndex(0, 5, 'ltr')).toBe(0);
    expect(pageToListIndex(5, 5, 'ltr')).toBe(5); // end card
  });

  it('reverses right-to-left and round-trips', () => {
    expect(pageToListIndex(0, 5, 'rtl')).toBe(5);
    expect(pageToListIndex(5, 5, 'rtl')).toBe(0);
    for (let page = 0; page <= 5; page++) {
      expect(listIndexToPage(pageToListIndex(page, 5, 'rtl'), 5, 'rtl')).toBe(page);
    }
  });

  it('clamps out of range pages', () => {
    expect(pageToListIndex(99, 5, 'ltr')).toBe(5);
    expect(pageToListIndex(-3, 5, 'ltr')).toBe(0);
  });
});

describe('tapZone', () => {
  it('maps thirds according to the reading direction', () => {
    expect(tapZone(10, 300, 'ltr')).toBe('previous');
    expect(tapZone(290, 300, 'ltr')).toBe('next');
    expect(tapZone(10, 300, 'rtl')).toBe('next');
    expect(tapZone(290, 300, 'rtl')).toBe('previous');
    expect(tapZone(150, 300, 'rtl')).toBe('menu');
  });
});

describe('prefetchWindow', () => {
  it('returns the next pages only', () => {
    expect(prefetchWindow(['a', 'b', 'c', 'd', 'e', 'f'], 1, 3)).toEqual(['c', 'd', 'e']);
    expect(prefetchWindow(['a', 'b'], 1)).toEqual([]);
  });
});

describe('resumePage', () => {
  it('restores unfinished chapters and restarts finished ones', () => {
    expect(resumePage(undefined, 10)).toBe(0);
    expect(resumePage({ page: 4, completed: false }, 10)).toBe(4);
    expect(resumePage({ page: 4, completed: true }, 10)).toBe(0);
    expect(resumePage({ page: 40, completed: false }, 10)).toBe(9);
  });
});

describe('pickResumeChapter', () => {
  const chapters = [chapter('1'), chapter('2'), chapter('3')];

  it('starts with the first chapter', () => {
    expect(pickResumeChapter(chapters, {})).toEqual({ chapter: chapters[0], label: 'Commencer la lecture' });
  });

  it('continues the last chapter touched when unfinished', () => {
    const result = pickResumeChapter(chapters, { '1': position(1, true), '2': position(2) });
    expect(result?.chapter.id).toBe('2');
    expect(result?.label).toBe('Continuer la lecture');
  });

  it('moves to the next chapter after a finished one', () => {
    expect(pickResumeChapter(chapters, { '2': position(5, true), '1': position(1) })?.chapter.id).toBe('3');
  });

  it('offers to re-read when everything is finished', () => {
    expect(pickResumeChapter(chapters, { '3': position(1, true) })).toEqual({
      chapter: chapters[2],
      label: 'Relire',
    });
  });

  it('returns nothing without chapters', () => {
    expect(pickResumeChapter([], {})).toBeUndefined();
  });
});

describe('prunePositions', () => {
  it('keeps the most recent entries', () => {
    const pruned = prunePositions({ a: position(1), b: position(3), c: position(2) }, 2);
    expect(Object.keys(pruned).sort()).toEqual(['b', 'c']);
  });
});
