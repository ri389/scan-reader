import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

/** Series followed by the user. Timestamps are epoch milliseconds. */
export const library = sqliteTable('library', {
  mangaId: text('manga_id').primaryKey(),
  title: text('title').notNull(),
  coverUrl: text('cover_url'),
  status: text('status').notNull(),
  anilistId: integer('anilist_id'),
  addedAt: integer('added_at').notNull(),
  /** Last time the series page was opened: chapters published after it are "new". */
  seenAt: integer('seen_at').notNull(),
  lastReadAt: integer('last_read_at'),
  chapterCount: integer('chapter_count').notNull().default(0),
  newChapterCount: integer('new_chapter_count').notNull().default(0),
  latestChapterAt: integer('latest_chapter_at'),
  checkedAt: integer('checked_at'),
});

/** Reading position per chapter, kept for followed and non-followed series. */
export const chapterProgress = sqliteTable(
  'chapter_progress',
  {
    chapterId: text('chapter_id').primaryKey(),
    mangaId: text('manga_id'),
    chapterNumber: text('chapter_number'),
    page: integer('page').notNull().default(0),
    pageCount: integer('page_count').notNull().default(0),
    completed: integer('completed', { mode: 'boolean' }).notNull().default(false),
    updatedAt: integer('updated_at').notNull(),
  },
  (table) => [index('chapter_progress_manga_idx').on(table.mangaId)],
);

/** Offline chapters (filled by the downloads feature). */
export const downloads = sqliteTable(
  'downloads',
  {
    chapterId: text('chapter_id').primaryKey(),
    mangaId: text('manga_id').notNull(),
    status: text('status', { enum: ['queued', 'downloading', 'paused', 'done', 'error'] }).notNull(),
    totalPages: integer('total_pages').notNull().default(0),
    downloadedPages: integer('downloaded_pages').notNull().default(0),
    error: text('error'),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
    mangaTitle: text('manga_title').notNull().default(''),
    coverUrl: text('cover_url'),
    chapterNumber: text('chapter_number'),
    chapterVolume: text('chapter_volume'),
    chapterTitle: text('chapter_title'),
    language: text('language').notNull().default('en'),
    /** JSON array of { id, name } scanlation groups. */
    groups: text('groups', { mode: 'json' }).$type<{ id: string; name: string }[]>().notNull().default([]),
    readableAt: text('readable_at').notNull().default(''),
    quality: text('quality', { enum: ['data', 'data-saver'] }).notNull().default('data'),
    /** JSON array of the page file names, in reading order. */
    files: text('files', { mode: 'json' }).$type<string[]>().notNull().default([]),
    bytes: integer('bytes').notNull().default(0),
  },
  (table) => [index('downloads_manga_idx').on(table.mangaId)],
);

export type LibraryEntry = typeof library.$inferSelect;
export type ChapterProgress = typeof chapterProgress.$inferSelect;
export type DownloadRow = typeof downloads.$inferSelect;
export type DownloadStatus = DownloadRow['status'];
