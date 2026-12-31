import { validateEnv } from './env.schema';

const REQUIRED = {
  DATABASE_URL: 'postgres://user:password@localhost:5432/db',
  MAIL_FROM: 'MageGuildWars <no-reply@example.test>',
  SMTP_HOST: 'localhost',
  SMTP_PORT: '1025',
  WEB_URL: 'http://localhost:3000',
};

describe('validateEnv', () => {
  it('applies defaults for optional variables', () => {
    expect(validateEnv(REQUIRED)).toEqual({
      ...REQUIRED,
      NODE_ENV: 'development',
      PORT: 3001,
      SMTP_PORT: 1025,
      SMTP_SECURE: false,
      TRUST_PROXY_HOPS: 0,
    });
  });

  it('coerces PORT from string', () => {
    expect(validateEnv({ ...REQUIRED, PORT: '4000' }).PORT).toBe(4000);
  });

  it('reduces WEB_URL to its origin', () => {
    expect(validateEnv({ ...REQUIRED, WEB_URL: 'https://example.test/' }).WEB_URL).toBe(
      'https://example.test',
    );
  });

  it.each(Object.keys(REQUIRED))('rejects missing %s', (key) => {
    expect(() => validateEnv({ ...REQUIRED, [key]: undefined })).toThrow(key);
  });

  it.each([
    ['DATABASE_URL', 'mysql://localhost/db'],
    ['NODE_ENV', 'staging'],
    ['WEB_URL', 'localhost:3000'],
    ['SMTP_USER', 'user-without-password'],
  ])('rejects invalid %s', (key, value) => {
    expect(() => validateEnv({ ...REQUIRED, [key]: value })).toThrow(key);
  });
});
