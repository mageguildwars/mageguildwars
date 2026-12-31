import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { getTestDatabaseUrl } from './test-database';

// Set before AppModule loads; NODE_ENV=test keeps apps/api/.env.development out of the tests
Object.assign(process.env, {
  DATABASE_URL: getTestDatabaseUrl(),
  GOOGLE_CLIENT_ID: 'test-client',
  GOOGLE_CLIENT_SECRET: 'test-client-secret',
  GOOGLE_REDIRECT_URI: 'http://api.test/auth/google/callback',
  MAIL_FROM: 'test@example.test',
  NODE_ENV: 'test',
  SMTP_HOST: 'localhost',
  SMTP_PORT: '1',
  TRUST_PROXY_HOPS: '1',
  UPLOADS_DIR: join(tmpdir(), 'mageguildwars-test-uploads'),
  WEB_URL: 'http://web.test',
});
