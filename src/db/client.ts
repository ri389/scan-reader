import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

import { runMigrations } from './migrations';
import * as schema from './schema';

function migrate(sqlite: SQLiteDatabase) {
  runMigrations({
    getUserVersion: () =>
      sqlite.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version ?? 0,
    apply: (sql, version) =>
      sqlite.withTransactionSync(() => {
        sqlite.execSync(sql);
        sqlite.execSync(`PRAGMA user_version = ${version}`);
      }),
  });
}

const sqlite = openDatabaseSync('scan-reader.db', { enableChangeListener: true });
sqlite.execSync('PRAGMA journal_mode = WAL;');
migrate(sqlite);

/** Shared Drizzle instance (synchronous expo-sqlite driver). */
export const db = drizzle(sqlite, { schema });
export { schema };
