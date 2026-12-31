import { existsSync } from 'node:fs';

import { defineConfig } from 'drizzle-kit';

// drizzle-kit runs with the package directory as cwd; NODE_ENV chooses the file, like in the API
const ENV_FILE = `../../.env.${process.env.NODE_ENV ?? 'development'}`;

if (existsSync(ENV_FILE)) {
  process.loadEnvFile(ENV_FILE);
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set (see .env.example)');
}

export default defineConfig({
  dbCredentials: { url: databaseUrl },
  dialect: 'postgresql',
  out: './drizzle',
  schema: './src/schema/index.ts',
});
