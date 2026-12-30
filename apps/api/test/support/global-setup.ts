import { createDb, migrateDatabase } from '@mageguildwars/db';

import { getTestDatabaseUrl } from './test-database';

const ensureDatabaseExists = async (url: string) => {
  const name = new URL(url).pathname.slice(1);
  const maintenanceUrl = new URL(url);
  maintenanceUrl.pathname = '/postgres';
  const { pool } = createDb(maintenanceUrl.toString());

  try {
    const { rowCount } = await pool.query('select 1 from pg_database where datname = $1', [name]);

    if (!rowCount) {
      await pool.query(`create database "${name.replaceAll('"', '""')}"`);
    }
  } finally {
    await pool.end();
  }
};

const setup = async () => {
  const url = getTestDatabaseUrl();
  await ensureDatabaseExists(url);
  const { db, pool } = createDb(url);

  try {
    await migrateDatabase(db);
  } finally {
    await pool.end();
  }
};

export default setup;
