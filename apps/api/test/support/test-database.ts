const DEFAULT_URL = 'postgres://mageguildwars:mageguildwars@localhost:5432/mageguildwars_test';

/** The tests wipe this database, so its name has to say that it is meant for them */
export const getTestDatabaseUrl = () => {
  const url = process.env.TEST_DATABASE_URL ?? DEFAULT_URL;

  if (!new URL(url).pathname.endsWith('_test')) {
    throw new Error('TEST_DATABASE_URL must point at a database whose name ends with "_test"');
  }

  return url;
};
