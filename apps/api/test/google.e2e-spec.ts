import { createHash } from 'node:crypto';

import type { CurrentUser } from '@mageguildwars/contracts';
import { eq, sessions, users } from '@mageguildwars/db';

import { UsersService } from '../src/users/users.service';
import { createFakeGoogle, ISSUER } from './support/fake-google';
import { createTestApp, type TestApp, WEB_ORIGIN } from './support/test-app';

const LOGIN_PAGE = `${WEB_ORIGIN}/login`;
const NATSU = { email: 'Natsu@gmail.test', email_verified: true, sub: 'google-natsu' };

const errorPage = (code: string) => `${LOGIN_PAGE}?error=${code}`;

const readSetCookie = (headers: Record<string, unknown>, name: string) =>
  ((headers['set-cookie'] ?? []) as string[])
    .find((cookie) => cookie.startsWith(`${name}=`))
    ?.split(';')[0];

describe('Google sign-in (e2e)', () => {
  let t: TestApp;
  let google: ReturnType<typeof createFakeGoogle>;

  const me = async (cookie?: string) =>
    ((await t.get('/auth/me', cookie).expect(200)).body as { user: CurrentUser | null }).user;

  const start = async () => {
    const response = await t.get('/auth/google').expect(302);

    return {
      cookie: readSetCookie(response.headers, 'mgw_google')!,
      params: new URL(response.headers.location!).searchParams,
    };
  };

  const finish = async (query: Record<string, string>, cookie?: string) => {
    const response = await t
      .get(
        `/auth/google/callback?${new URLSearchParams({ iss: ISSUER, ...query }).toString()}`,
        cookie,
      )
      .expect(302);

    return {
      location: response.headers.location,
      session: readSetCookie(response.headers, 'mgw_session'),
    };
  };

  /** Goes through the whole flow the way a browser does */
  const signIn = async (claims: Record<string, unknown> = NATSU) => {
    const { cookie, params } = await start();
    google.claims = { nonce: params.get('nonce'), ...claims };

    return finish({ code: 'code', state: params.get('state')! }, cookie);
  };

  beforeAll(async () => {
    google = createFakeGoogle();
    t = await createTestApp();
  });

  beforeEach(async () => {
    google.isDown = false;
    google.tokenRequests.length = 0;
    await t.reset();
  });

  afterAll(async () => {
    jest.restoreAllMocks();
    await t.app.close();
  });

  // Has to be the first test: later ones reuse the configuration loaded from Google
  it('recovers after Google could not be reached', async () => {
    google.isDown = true;
    const failed = await t.get('/auth/google').expect(302);
    expect(failed.headers.location).toBe(errorPage('GOOGLE_SIGN_IN_FAILED'));

    google.isDown = false;
    await expect(signIn()).resolves.toMatchObject({ location: LOGIN_PAGE });
  });

  it('sends the user to Google and binds the answer to this browser', async () => {
    const response = await t.get('/auth/google').expect(302);

    const url = new URL(response.headers.location!);
    expect(url.origin + url.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth');
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      client_id: 'test-client',
      code_challenge_method: 'S256',
      prompt: 'select_account',
      redirect_uri: 'http://api.test/auth/google/callback',
      response_type: 'code',
      scope: 'openid email',
    });
    expect(response.headers['set-cookie']![0]).toMatch(/^mgw_google=.*HttpOnly.*SameSite=Lax/);
  });

  it('proves to Google that the code comes back from the same flow', async () => {
    const { cookie, params } = await start();
    google.claims = { ...NATSU, nonce: params.get('nonce') };
    await finish({ code: 'code', state: params.get('state')! }, cookie);

    const [request] = google.tokenRequests;
    const challenge = createHash('sha256')
      .update(request!.get('code_verifier')!)
      .digest('base64url');
    expect(challenge).toBe(params.get('code_challenge'));
    expect(request!.get('redirect_uri')).toBe('http://api.test/auth/google/callback');
  });

  it('creates an account on the first sign-in and reuses it later', async () => {
    const first = await signIn();
    const second = await signIn();

    expect(first.location).toBe(LOGIN_PAGE);
    const user = await me(first.session);
    expect(user).toMatchObject({
      activeCharacter: null,
      authProvider: 'google',
      email: 'natsu@gmail.test',
      login: null,
    });
    expect(user?.permissions).toContain('character.create');
    expect((await me(second.session))?.id).toBe(user?.id);

    const rows = await t.db.select().from(users);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ googleId: 'google-natsu', password: null });
    expect(rows[0]!.emailVerifiedAt).toBeInstanceOf(Date);
  });

  it.each([
    ['confirmed', () => t.createAccount('natsu')],
    ['unconfirmed', () => t.register('natsu')],
  ])('rejects an address taken by a %s password account', async (_state, createAccount) => {
    await createAccount();

    const { location, session } = await signIn({ ...NATSU, email: 'natsu@example.test' });

    expect(location).toBe(errorPage('EMAIL_TAKEN'));
    expect(session).toBeUndefined();
    expect(await t.db.select().from(users)).toMatchObject([{ authProvider: 'local' }]);
  });

  it.each([false, undefined])(
    'does not create an account when email_verified is %s',
    async (value) => {
      const { location, session } = await signIn({ ...NATSU, email_verified: value });

      expect(location).toBe(errorPage('EMAIL_NOT_VERIFIED'));
      expect(session).toBeUndefined();
      expect(await t.db.select().from(users)).toHaveLength(0);
    },
  );

  describe('when the address changes in Google', () => {
    it('takes over the new one', async () => {
      await signIn();
      const { session } = await signIn({ ...NATSU, email: 'salamander@gmail.test' });

      await expect(me(session)).resolves.toMatchObject({ email: 'salamander@gmail.test' });
    });

    it.each([
      ['another account has it', { email: 'gray@example.test' }],
      ['Google does not confirm it', { email: 'new@gmail.test', email_verified: false }],
    ])('keeps the old one if %s', async (_reason, change) => {
      await t.createAccount('gray');
      await signIn();

      const { location, session } = await signIn({ ...NATSU, ...change });

      expect(location).toBe(LOGIN_PAGE);
      await expect(me(session)).resolves.toMatchObject({ email: 'natsu@gmail.test' });
    });
  });

  describe('refuses', () => {
    const expectNoSession = async ({ session }: { session?: string }) => {
      expect(session).toBeUndefined();
      expect(await t.db.select().from(sessions)).toHaveLength(0);
    };

    it('an answer in a browser that did not start the flow', async () => {
      const { params } = await start();
      google.claims = { ...NATSU, nonce: params.get('nonce') };

      const result = await finish({ code: 'code', state: params.get('state')! });

      expect(result.location).toBe(errorPage('GOOGLE_SIGN_IN_FAILED'));
      expect(google.tokenRequests).toHaveLength(0);
      await expectNoSession(result);
    });

    it('a different state', async () => {
      const { cookie } = await start();

      const result = await finish({ code: 'code', state: 'forged' }, cookie);

      expect(result.location).toBe(errorPage('GOOGLE_SIGN_IN_FAILED'));
      expect(google.tokenRequests).toHaveLength(0);
      await expectNoSession(result);
    });

    it.each([
      ['nonce', { nonce: 'forged' }],
      ['audience', { aud: 'another-client' }],
      ['issuer', { iss: 'https://evil.test' }],
      ['expiry', { exp: 1 }],
    ])('a token with a wrong %s', async (_claim, claims) => {
      const result = await signIn({ ...NATSU, ...claims });

      expect(result.location).toBe(errorPage('GOOGLE_SIGN_IN_FAILED'));
      await expectNoSession(result);
    });

    it('when Google goes down half-way', async () => {
      const { cookie, params } = await start();
      google.isDown = true;

      const result = await finish({ code: 'code', state: params.get('state')! }, cookie);

      expect(result.location).toBe(errorPage('GOOGLE_SIGN_IN_FAILED'));
      await expectNoSession(result);
    });
  });

  it('giving up on the Google page is not an error', async () => {
    const { cookie, params } = await start();

    const result = await finish({ error: 'access_denied', state: params.get('state')! }, cookie);

    expect(result).toEqual({ location: LOGIN_PAGE, session: undefined });
  });

  it('a banned account signs in and sees the reason', async () => {
    await signIn();
    await t.db
      .update(users)
      .set({ banReason: 'Plagiat', bannedAt: new Date() })
      .where(eq(users.googleId, 'google-natsu'));

    const { session } = await signIn();

    await expect(me(session)).resolves.toMatchObject({ ban: { reason: 'Plagiat' } });
  });

  it('starts over with a new account after the old one is deleted', async () => {
    const { session } = await signIn();
    const oldId = (await me(session))!.id;
    await t.db.transaction((tx) => t.app.get(UsersService, { strict: false }).anonymize(oldId, tx));

    const again = await signIn();

    const user = await me(again.session);
    expect(user).toMatchObject({ email: 'natsu@gmail.test' });
    expect(user!.id).not.toBe(oldId);
  });
});
