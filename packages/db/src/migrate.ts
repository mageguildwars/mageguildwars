import { fileURLToPath } from 'node:url';

import { migrate } from 'drizzle-orm/node-postgres/migrator';

import type { Database } from './client.js';

const MIGRATIONS_FOLDER = fileURLToPath(new URL('../drizzle', import.meta.url));

export const migrateDatabase = (db: Database) =>
  migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
