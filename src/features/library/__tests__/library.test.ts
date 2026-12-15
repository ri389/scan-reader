import type { Chapter } from '@/api/mangadex';

import {
  chapterProgressLabel,
  formatLastRead,
  chaptersBefore,
  continueReading,
  countNewChapters,
  latestChapterTime,
  type LibraryItem,
  readingSummary,
  sortLibrary,
} from '../logic';

const chapter = (id: string, number: string | null, readableAt = '2026-01-01T00:00:00Z'): Chapter => ({
  id,
  mangaId: 'm',
  number,
  volume: null,
  title: null,
  language: 'fr',
  pages: 10,
  readableAt,
  groups: [],
  externalUrl: null,
});

const progress = (completed: boolean, page = 0, pageCount = 10) => ({
  page,
  pageCount,
  completed,
  updatedAt: 1,
});

describe('countNewChapters', () => {
  const since = Date.parse('2026-06-01T00:00:00Z');
  const chapters = [
    chapter('old', '1', '2026-05-01T00:00:00Z'),
    chapter('new', '2', '2026-06-02T00:00:00Z'),
    chapter('newRead', '3', '2026-06-03T00:00:00Z'),
  ];

  it('counts unread chapters published after the last visit', () => {
    expect(countNewChapters(chapters, since, { newRead: progress(true) })).toBe(1);
  });

  it('counts a started chapter as new', () => {
    expect(countNewChapters(chapters, since, { new: progress(false, 4) })).toBe(2);
  });
});

describe('latestChapterTime', () => {
  it('returns the most recent date', () => {
    expect(
      latestChapterTime([chapter('a', '1', '2026-01-01T00:00:00Z'), chapter('b', '2', '2026-03-01T00:00:00Z')]),
    ).toBe(Date.parse('2026-03-01T00:00:00Z'));
  });

  it('is null without chapters', () => {
    expect(latestChapterTime([])).toBeNull();
  });
});

describe('sortLibrary', () => {
  const item = (title: string, extra: Partial<LibraryItem> = {}): LibraryItem => ({
    mangaId: title,
    title,
    addedAt: 0,
    lastReadAt: null,
    newChapterCount: 0,
    latestChapterAt: null,
    ...extra,
  });
  const items = [
    item('Berserk', { lastReadAt: 10 }),
    item('akira', { addedAt: 30 }),
    item('Claymore', { newChapterCount: 2, lastReadAt: 5 }),
  ];

  it('sorts by title ignoring case', () => {
    expect(sortLibrary(items, 'title').map((i) => i.title)).toEqual(['akira', 'Berserk', 'Claymore']);
  });

  it('sorts by last activity', () => {
    expect(sortLibrary(items, 'recent').map((i) => i.title)).toEqual(['akira', 'Berserk', 'Claymore']);
  });

  it('puts series with new chapters first', () => {
    expect(sortLibrary(items, 'updates')[0]?.title).toBe('Claymore');
  });

  it('does not mutate its input', () => {
    sortLibrary(items, 'title');
    expect(items[0]?.title).toBe('Berserk');
  });
});

describe('chaptersBefore', () => {
  const list = [chapter('a', '1'), chapter('b', '2'), chapter('c', '3')];

  it('returns the chapters preceding the given one', () => {
    expect(chaptersBefore(list, list[2]!).map((c) => c.id)).toEqual(['a', 'b']);
    expect(chaptersBefore(list, list[0]!)).toEqual([]);
  });

  it('falls back to the chapter number for unknown chapters', () => {
    expect(chaptersBefore(list, chapter('x', '2.5')).map((c) => c.id)).toEqual(['a', 'b']);
  });
});

describe('readingSummary', () => {
  it('caps the read count to the total', () => {
    expect(readingSummary(12, 10)).toEqual({ read: 10, total: 10, ratio: 1 });
    expect(readingSummary(0, 0).ratio).toBe(0);
  });
});

describe('chapterProgressLabel', () => {
  it('describes the chapter state', () => {
    expect(chapterProgressLabel(undefined)).toBeNull();
    expect(chapterProgressLabel(progress(true))).toBe('Lu');
    expect(chapterProgressLabel(progress(false, 4, 20))).toBe('Page 5/20');
  });
});

describe('formatLastRead', () => {
  const now = new Date(2026, 11, 15, 15, 0).getTime();
  const at = (day: number, hour = 10) => new Date(2026, 11, day, hour).getTime();

  it('uses calendar days', () => {
    expect(formatLastRead(null, now)).toBe('Pas encore commencé');
    expect(formatLastRead(at(15, 1), now)).toBe('Lu aujourd’hui');
    expect(formatLastRead(at(14, 23), now)).toBe('Lu hier');
    expect(formatLastRead(at(12), now)).toBe('Lu il y a 3 jours');
    expect(formatLastRead(at(1), now)).toBe('Lu il y a 2 semaines');
    expect(formatLastRead(new Date(2026, 5, 1).getTime(), now)).toBe('Lu il y a 6 mois');
  });
});

describe('continueReading', () => {
  const item = (id: string, lastReadAt: number | null, readCount: number, chapterCount: number, newChapterCount = 0) => ({
    id,
    lastReadAt,
    readCount,
    chapterCount,
    newChapterCount,
  });

  it('keeps started series that are not finished, most recent first', () => {
    const result = continueReading([
      item('old', 100, 2, 10),
      item('never', null, 0, 10),
      item('recent', 300, 1, 10),
      item('done', 200, 10, 10),
      item('done-new', 150, 10, 10, 2),
    ]);
    expect(result.map((entry) => entry.id)).toEqual(['recent', 'done-new', 'old']);
  });

  it('respects the limit', () => {
    const many = Array.from({ length: 15 }, (_, index) => item(String(index), index + 1, 0, 5));
    expect(continueReading(many, 4)).toHaveLength(4);
  });
});
