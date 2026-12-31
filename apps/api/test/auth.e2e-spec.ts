import type { CurrentUser } from '@mageguildwars/contracts';
import { emailTokens, eq, sessions, users } from '@mageguildwars/db';

import { CleanupService } from '../src/auth/cleanup.service';
import { createTestApp, PASSWORD, type TestApp } from './support/test-app';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const NEW_PASSWORD = 'Nowa-Smocza-Luska-27';

const fromNow = (ms: number) => new Date(Date.now() + ms);

describe('auth (e2e)', () => {
  let t: TestApp;

  const me = async (cookie?: string) =>
    ((await t.get('/auth/me', cookie).expect(200)).body as { user: CurrentUser | null }).user;

  beforeAll(async () => {
    t = await createTestApp();
  });

  beforeEach(() => t.reset());

  afterAll(() => t.app.close());

  describe('registration', () => {
    it('allows signing in only after the address is confirmed', async () => {
      const email = await t.register('natsu');
      const credentials = { identifier: 'natsu', password: PASSWORD };

      const rejected = await t.send('post', '/auth/login', credentials).expect(403);
      expect(rejected.body).toMatchObject({ code: 'EMAIL_NOT_VERIFIED' });

      await t.send('post', '/auth/verify-email', { token: t.getToken(email) }).expect(204);
      const cookie = await t.signIn('natsu');

      await expect(me(cookie)).resolves.toMatchObject({
        activeCharacter: null,
        ban: null,
        email,
        login: 'natsu',
      });
    });

    it.each([
      ['LOGIN_TAKEN', 'login', { email: 'other@example.test', login: 'NATSU' }],
      ['EMAIL_TAKEN', 'email', { email: 'Natsu@Example.test', login: 'other' }],
    ])('answers %s regardless of letter case', async (code, field, input) => {
      await t.register('natsu');

      const response = await t
        .send('post', '/auth/register', { ...input, password: PASSWORD })
        .expect(409);

      expect(response.body).toMatchObject({
        code,
        fields: { [field]: expect.any(String) as string },
      });
    });

    it('reports invalid fields', async () => {
      const response = await t
        .send('post', '/auth/register', { email: 'x', login: 'a', password: 'short' })
        .expect(400);

      const { code, fields } = response.body as { code: string; fields: Record<string, string> };
      expect(code).toBe('VALIDATION_FAILED');
      expect(Object.keys(fields).sort()).toEqual(['email', 'login', 'password']);
    });

    it('never stores the password or the token in plain text', async () => {
      const email = await t.register('natsu');

      const [user] = await t.db.select().from(users);
      const [token] = await t.db.select().from(emailTokens);
      expect(user?.password).toMatch(/^\$argon2id\$/);
      expect(token?.tokenHash).not.toContain(t.getToken(email));
    });
  });

  describe('e-mail links', () => {
    it('work only once', async () => {
      const token = t.getToken(await t.register('natsu'));
      await t.send('post', '/auth/verify-email', { token }).expect(204);

      const response = await t.send('post', '/auth/verify-email', { token }).expect(400);
      expect(response.body).toMatchObject({ code: 'INVALID_LINK' });
    });

    it('expire', async () => {
      const token = t.getToken(await t.register('natsu'));
      await t.db
        .update(emailTokens)
        .set({ expiresAt: fromNow(-1000) })
        .where(eq(emailTokens.type, 'verify_email'));

      const response = await t.send('post', '/auth/verify-email', { token });
      expect(response.status).toBe(400);
    });

    it('stop working when a new one is sent', async () => {
      const email = await t.register('natsu');
      const oldToken = t.getToken(email);
      await t.send('post', '/auth/resend-verification', { email }).expect(204);

      const old = await t.send('post', '/auth/verify-email', { token: oldToken });
      const current = await t.send('post', '/auth/verify-email', { token: t.getToken(email) });
      expect([old.status, current.status]).toEqual([400, 204]);
    });

    it('cannot be used for a different purpose', async () => {
      const token = t.getToken(await t.register('natsu'));

      const response = await t.send('post', '/auth/reset-password', {
        password: NEW_PASSWORD,
        token,
      });
      expect(response.status).toBe(400);
    });

    it.each(['/auth/resend-verification', '/auth/forgot-password'])(
      '%s does not reveal that the address is unknown',
      async (path) => {
        await t.send('post', path, { email: 'nobody@example.test' }).expect(204);
        expect(t.outbox).toHaveLength(0);
      },
    );
  });

  describe('signing in', () => {
    it('accepts login and e-mail in any letter case', async () => {
      await t.createAccount('Natsu');

      await expect(t.signIn('nATSU')).resolves.toContain('mgw_session=');
      await expect(t.signIn('NATSU@example.test')).resolves.toContain('mgw_session=');
    });

    it('gives the same answer for a wrong password and an unknown login', async () => {
      await t.createAccount('natsu');

      const wrong = await t
        .send('post', '/auth/login', { identifier: 'natsu', password: 'wrong' })
        .expect(401);
      const unknown = await t
        .send('post', '/auth/login', { identifier: 'nobody', password: 'wrong' })
        .expect(401);

      expect(wrong.body).toEqual(unknown.body);
    });

    it('sets a cookie that scripts cannot read', async () => {
      await t.createAccount('natsu');
      const response = await t.send('post', '/auth/login', {
        identifier: 'natsu',
        password: PASSWORD,
      });

      expect(response.headers['set-cookie']![0]).toMatch(/HttpOnly.*SameSite=Lax/);
    });

    it('ends the session on logout', async () => {
      const { cookie } = await t.createAccount('natsu');
      await t.send('post', '/auth/logout', {}, cookie).expect(204);

      await expect(me(cookie)).resolves.toBeNull();
      await t.get('/characters/mine', cookie).expect(401);
    });
  });

  describe('sessions', () => {
    it('do not work after they expire', async () => {
      const { cookie, id } = await t.createAccount('natsu');
      await t.db
        .update(sessions)
        .set({ expiresAt: fromNow(-1000) })
        .where(eq(sessions.userId, id));

      await expect(me(cookie)).resolves.toBeNull();
    });

    it('are extended to 30 days when used', async () => {
      const { cookie, id } = await t.createAccount('natsu');
      await t.db
        .update(sessions)
        .set({ expiresAt: fromNow(DAY_MS) })
        .where(eq(sessions.userId, id));

      const response = await t.get('/auth/me', cookie).expect(200);

      const [session] = await t.db.select().from(sessions);
      expect(session!.expiresAt.getTime()).toBeGreaterThan(fromNow(29 * DAY_MS).getTime());
      expect(response.headers['set-cookie']).toHaveLength(1);
    });

    it('are not written again within an hour', async () => {
      const { cookie } = await t.createAccount('natsu');

      const response = await t.get('/auth/me', cookie).expect(200);

      expect(response.headers['set-cookie']).toBeUndefined();
    });
  });

  it('password reset replaces the password and ends all sessions', async () => {
    const { cookie, email } = await t.createAccount('natsu');
    const otherCookie = await t.signIn('natsu');
    await t.send('post', '/auth/forgot-password', { email }).expect(204);

    await t
      .send('post', '/auth/reset-password', { password: NEW_PASSWORD, token: t.getToken(email) })
      .expect(204);

    await expect(me(cookie)).resolves.toBeNull();
    await expect(me(otherCookie)).resolves.toBeNull();
    await t.send('post', '/auth/login', { identifier: 'natsu', password: PASSWORD }).expect(401);
    await expect(t.signIn('natsu', NEW_PASSWORD)).resolves.toBeTruthy();
  });

  it('a banned account sees the reason and can do nothing else', async () => {
    const { cookie, id } = await t.createAccount('natsu');
    await t.db
      .update(users)
      .set({ banReason: 'Plagiat', bannedAt: new Date() })
      .where(eq(users.id, id));

    await expect(me(cookie)).resolves.toMatchObject({
      ban: { reason: 'Plagiat' },
      permissions: [],
    });
    const response = await t
      .send('post', '/characters', { firstName: 'Natsu' }, cookie)
      .expect(403);
    expect(response.body).toMatchObject({ code: 'ACCOUNT_BANNED' });
  });

  it('cleanup removes stale accounts, sessions and links, and nothing else', async () => {
    await t.createAccount('natsu');
    await t.createAccount('gray');
    await t.register('fresh');
    await t.register('stale');
    await t.db
      .update(users)
      .set({ createdAt: fromNow(-8 * DAY_MS) })
      .where(eq(users.login, 'stale'));
    // Verified accounts stay regardless of age
    await t.db
      .update(users)
      .set({ createdAt: fromNow(-8 * DAY_MS) })
      .where(eq(users.login, 'natsu'));
    const [natsu] = await t.db.select().from(users).where(eq(users.login, 'natsu'));
    await t.db
      .update(sessions)
      .set({ expiresAt: fromNow(-1000) })
      .where(eq(sessions.userId, natsu!.id));

    await t.app.get(CleanupService, { strict: false }).run();

    const logins = (await t.db.select().from(users)).map((user) => user.login).sort();
    expect(logins).toEqual(['fresh', 'gray', 'natsu']);
    expect(await t.db.select().from(sessions)).toHaveLength(1);
    expect(await t.db.select().from(emailTokens)).toHaveLength(1);
  });
});
