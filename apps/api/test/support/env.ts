import { getTestDatabaseUrl } from './test-database';

// Set before AppModule loads; real variables take precedence over apps/api/.env
Object.assign(process.env, {
  DATABASE_URL: getTestDatabaseUrl(),
  MAIL_FROM: 'test@example.test',
  NODE_ENV: 'test',
  SMTP_HOST: 'localhost',
  SMTP_PORT: '1',
  TRUST_PROXY_HOPS: '1',
  WEB_URL: 'http://web.test',
});
