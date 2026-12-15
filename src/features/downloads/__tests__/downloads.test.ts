import type { Chapter } from '@/api/mangadex';
import type { DownloadRow } from '@/db/schema';

import {
  chapterFromDownload,
  downloadRatio,
  downloadStatusLabel,
  formatBytes,
  groupDownloads,
  pageFileName,
  retryDelay,
  selectBatch,
  sortDownloadedChapters,
} from '../logic';

const chapter = (id: string, number: string, externalUrl: string | null = null): Chapter => ({
  id,
  mangaId: 'm',
  number,
  volume: null,
  title: null,
  language: 'fr',
  pages: 10,
  readableAt: '2026-01-01T00:00:00Z',
  groups: [],
  externalUrl,
});

const row = (chapterId: string, extra: Partial<DownloadRow> = {}): DownloadRow => ({
  chapterId,
  mangaId: 'm',
  status: 'done',
  totalPages: 10,
  downloadedPages: 10,
  error: null,
  createdAt: 0,
  updatedAt: 0,
  mangaTitle: 'Série',
  coverUrl: null,
  chapterNumber: chapterId,
  chapterVolume: null,
  chapterTitle: null,
  language: 'fr',
  groups: [{ id: 'g', name: 'Team' }],
  readableAt: '2026-01-01T00:00:00Z',
  quality: 'data',
  files: ['001.jpg'],
  bytes: 1000,
  ...extra,
});

const read = { page: 9, pageCount: 10, completed: true, updatedAt: 1 };

describe('pageFileName', () => {
  it('pads the index and keeps the extension', () => {
    expect(pageFileName(0, 'https://x/data/h/a1-abc.png')).toBe('001.png');
    expect(pageFileName(41, 'https://x/data/h/b.jpeg?token=1')).toBe('042.jpeg');
    expect(pageFileName(2, 'https://x/data/h/noext')).toBe('003.jpg');
  });
});

describe('retryDelay', () => {
  it('backs off exponentially', () => {
    expect([0, 1, 2].map(retryDelay)).toEqual([1000, 2000, 4000]);
  });
});

describe('downloadRatio and status label', () => {
  it('reports progress', () => {
    expect(downloadRatio(row('1', { status: 'downloading', downloadedPages: 5 }))).toBe(0.5);
    expect(downloadRatio(row('1', { status: 'queued', totalPages: 0, downloadedPages: 0 }))).toBe(0);
    expect(downloadRatio(row('1'))).toBe(1);
    expect(downloadStatusLabel(row('1', { status: 'downloading', downloadedPages: 3 }))).toBe('3/10 pages');
    expect(downloadStatusLabel(row('1', { status: 'paused', downloadedPages: 0 }))).toBe('En pause');
    expect(downloadStatusLabel(row('1', { status: 'paused', downloadedPages: 4 }))).toBe('En pause · 4/10 pages');
  });
});

describe('formatBytes', () => {
  it('uses French units', () => {
    expect(formatBytes(500)).toBe('500 o');
    expect(formatBytes(2048)).toMatch(/^2 Ko$/);
    expect(formatBytes(5.5 * 1024 * 1024)).toMatch(/^5,5 Mo$/);
  });
});

describe('selectBatch', () => {
  const chapters = [chapter('a', '1'), chapter('b', '2'), chapter('c', '3', 'https://ext'), chapter('d', '4')];

  it('skips external and known chapters', () => {
    expect(selectBatch('all', chapters, {}, new Set(['b'])).map((c) => c.id)).toEqual(['a', 'd']);
  });

  it('selects unread chapters', () => {
    expect(selectBatch('unread', chapters, { a: read }, new Set()).map((c) => c.id)).toEqual(['b', 'd']);
  });

  it('selects the next chapters after the furthest read one', () => {
    expect(selectBatch('next', chapters, { b: read }, new Set(), 5).map((c) => c.id)).toEqual(['d']);
    expect(selectBatch('next', chapters, {}, new Set(), 2).map((c) => c.id)).toEqual(['a', 'b']);
  });
});

describe('offline helpers', () => {
  it('rebuilds a chapter from its download', () => {
    const rebuilt = chapterFromDownload(row('7'));
    expect(rebuilt).toMatchObject({ id: '7', number: '7', groups: [{ id: 'g', name: 'Team' }], externalUrl: null });
  });

  it('sorts downloaded chapters by number', () => {
    expect(sortDownloadedChapters([row('10'), row('2'), row('2.5')]).map((r) => r.chapterId)).toEqual([
      '2',
      '2.5',
      '10',
    ]);
  });

  it('groups per series with active ones first', () => {
    const groups = groupDownloads([
      row('1', { mangaId: 'x', mangaTitle: 'Alpha' }),
      row('2', { mangaId: 'y', mangaTitle: 'Beta', status: 'downloading', bytes: 0 }),
      row('3', { mangaId: 'x', mangaTitle: 'Alpha' }),
    ]);
    expect(groups.map((g) => g.mangaId)).toEqual(['y', 'x']);
    expect(groups[1]).toMatchObject({ done: 2, bytes: 2000, active: false });
  });
});
