/**
 * Ordered schema migrations. The database `user_version` stores how many have
 * been applied; never edit a released migration, append a new one instead.
 * Keep in sync with ./schema.ts.
 */
export const MIGRATIONS: readonly string[] = [
  `
  CREATE TABLE library (
    manga_id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    cover_url TEXT,
    status TEXT NOT NULL,
    anilist_id INTEGER,
    added_at INTEGER NOT NULL,
    seen_at INTEGER NOT NULL,
    last_read_at INTEGER,
    chapter_count INTEGER NOT NULL DEFAULT 0,
    new_chapter_count INTEGER NOT NULL DEFAULT 0,
    latest_chapter_at INTEGER,
    checked_at INTEGER
  );
  CREATE TABLE chapter_progress (
    chapter_id TEXT PRIMARY KEY NOT NULL,
    manga_id TEXT,
    chapter_number TEXT,
    page INTEGER NOT NULL DEFAULT 0,
    page_count INTEGER NOT NULL DEFAULT 0,
    completed INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL
  );
  CREATE INDEX chapter_progress_manga_idx ON chapter_progress (manga_id);
  CREATE TABLE downloads (
    chapter_id TEXT PRIMARY KEY NOT NULL,
    manga_id TEXT NOT NULL,
    status TEXT NOT NULL,
    total_pages INTEGER NOT NULL DEFAULT 0,
    downloaded_pages INTEGER NOT NULL DEFAULT 0,
    error TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE INDEX downloads_manga_idx ON downloads (manga_id);
  `,
  // 2: what the offline reader and the downloads screen need without network.
  `
  ALTER TABLE downloads ADD COLUMN manga_title TEXT NOT NULL DEFAULT '';
  ALTER TABLE downloads ADD COLUMN cover_url TEXT;
  ALTER TABLE downloads ADD COLUMN chapter_number TEXT;
  ALTER TABLE downloads ADD COLUMN chapter_volume TEXT;
  ALTER TABLE downloads ADD COLUMN chapter_title TEXT;
  ALTER TABLE downloads ADD COLUMN language TEXT NOT NULL DEFAULT 'en';
  ALTER TABLE downloads ADD COLUMN groups TEXT NOT NULL DEFAULT '[]';
  ALTER TABLE downloads ADD COLUMN readable_at TEXT NOT NULL DEFAULT '';
  ALTER TABLE downloads ADD COLUMN quality TEXT NOT NULL DEFAULT 'data';
  ALTER TABLE downloads ADD COLUMN files TEXT NOT NULL DEFAULT '[]';
  ALTER TABLE downloads ADD COLUMN bytes INTEGER NOT NULL DEFAULT 0;
  `,
];

export interface MigrationTarget {
  getUserVersion(): number;
  /** Runs the statements and stores the new version atomically. */
  apply(sql: string, version: number): void;
}

/** Applies pending migrations; returns how many ran. */
export function runMigrations(target: MigrationTarget, migrations = MIGRATIONS): number {
  const current = target.getUserVersion();
  let applied = 0;
  for (let version = current + 1; version <= migrations.length; version++) {
    target.apply(migrations[version - 1]!, version);
    applied++;
  }
  return applied;
}
