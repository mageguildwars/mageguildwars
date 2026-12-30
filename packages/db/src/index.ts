export { createDb, type Database, type DatabaseConnection } from './client.js';
export { migrateDatabase } from './migrate.js';
export * from './schema/index.js';
// Query operators come from here, so that the API always uses the same drizzle-orm instance as the schema
export * from 'drizzle-orm/sql';
