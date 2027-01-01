import type {
  AccountDetails,
  AccountList,
  CharacterSummary,
  CurrentUser,
  RoleKey,
  StaffRoleKey,
} from '@mageguildwars/contracts';
import { characters, eq, sessions, users } from '@mageguildwars/db';

import { CharactersService } from '../src/characters/characters.service';
import { createTestApp, PASSWORD, type TestApp } from './support/test-app';

type Account = Awaited<ReturnType<TestApp['createAccount']>>;

const NEW_EMAIL = 'new@example.test';
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';
const REASON = { reason: 'Spam w wątkach' };

describe('moderation (e2e)', () => {
  let t: TestApp;

  const path = (id: string, action = '') => `/moderation/accounts/${id}${action}`;

  const me = async (cookie: string) =>
    ((await t.get('/auth/me', cookie).expect(200)).body as { user: CurrentUser | null }).user;

  const list = async (cookie: string, query = '') =>
    (await t.get(`/moderation/accounts${query}`, cookie).expect(200)).body as AccountList;

  const details = async (actor: Account, id: string) =>
    (await t.get(path(id), actor.cookie).expect(200)).body as AccountDetails;

  const createPlayer = async (login: string) => {
    const account = await t.createAccount(login);
    const response = await t.send('post', '/characters', { firstName: login }, account.cookie);

    return { ...account, characterId: (response.body as CharacterSummary).id };
  };

  const createStaff = async (role: StaffRoleKey, login: string = role.replace('_', '-')) => {
    const account = await t.createAccount(login);
    const { id } = await t.app
      .get(CharactersService, { strict: false })
      .createStaff(account.id, { firstName: login, role });

    return { ...account, characterId: id };
  };

  const createWithRole = (role: RoleKey, login: string) =>
    role === 'player' ? createPlayer(login) : createStaff(role, login);

  /** Every action on someone else's account that the hierarchy applies to */
  const actOn = async (actor: Account, id: string, actions = Object.keys(ACTIONS)) => {
    const statuses: Record<string, number> = {};

    for (const name of actions) {
      const [method, action, body] = ACTIONS[name as keyof typeof ACTIONS];
      statuses[name] = (await t.send(method, path(id, action), body, actor.cookie)).status;
    }

    return statuses;
  };

  const ACTIONS = {
    login: ['put', '/login', { login: 'renamed' }],
    ban: ['put', '/ban', REASON],
    liftBan: ['delete', '/ban', {}],
    restrict: ['put', '/restrictions/post.create', REASON],
    liftRestriction: ['delete', '/restrictions/post.create', {}],
    email: ['put', '/email', { email: NEW_EMAIL }],
    resetPassword: ['post', '/password-reset', {}],
    delete: ['delete', '', {}],
  } as const;

  const everyAction = (status: number) =>
    Object.fromEntries(Object.keys(ACTIONS).map((name) => [name, status]));

  beforeAll(async () => {
    t = await createTestApp();
  });

  beforeEach(() => t.reset());

  afterAll(() => t.app.close());

  describe('access', () => {
    it.each(['player', 'game_master'] as const)('%s has none', async (role) => {
      const actor = await createWithRole(role, 'gray');
      const { id } = await createPlayer('natsu');

      expect((await t.get('/moderation/accounts', actor.cookie)).status).toBe(403);
      expect((await t.get(path(id), actor.cookie)).status).toBe(403);
      await expect(actOn(actor, id)).resolves.toEqual(everyAction(403));
    });

    it.each(['player', 'game_master'] as const)(
      'a Moderator manages a %s, apart from what belongs to an Administrator',
      async (role) => {
        const moderator = await createStaff('moderator');
        const { id } = await createWithRole(role, 'natsu');

        await expect(actOn(moderator, id)).resolves.toEqual({
          ...everyAction(204),
          delete: 403,
          email: 403,
          resetPassword: 403,
        });
      },
    );

    it.each(['moderator', 'admin'] as const)(
      'a Moderator cannot touch or see an account ranked %s, whichever character is active',
      async (role) => {
        const moderator = await createStaff('moderator');
        const target = await createPlayer('natsu');
        await t.app
          .get(CharactersService, { strict: false })
          .createStaff(target.id, { firstName: 'Profil', role });

        await expect(actOn(moderator, target.id)).resolves.toEqual(everyAction(403));
        expect((await t.get(path(target.id), moderator.cookie)).status).toBe(403);
      },
    );

    it('an Administrator manages another Administrator', async () => {
      const admin = await createStaff('admin');
      const other = await createStaff('admin', 'mavis');

      await expect(actOn(admin, other.id)).resolves.toEqual(everyAction(204));
    });

    it('nobody manages the own account this way, but may look at it', async () => {
      const admin = await createStaff('admin');

      await expect(actOn(admin, admin.id)).resolves.toEqual(everyAction(403));
      await expect(details(admin, admin.id)).resolves.toMatchObject({ login: 'admin' });
    });

    it('unknown accounts do not exist', async () => {
      const admin = await createStaff('admin');

      await expect(actOn(admin, UNKNOWN_ID)).resolves.toEqual(everyAction(404));
      expect((await t.get(path('not-an-id'), admin.cookie)).status).toBe(404);
    });
  });

  describe('list', () => {
    it('finds accounts by login, e-mail and character name', async () => {
      const admin = await createStaff('admin');
      const natsu = await createPlayer('natsu');
      await t.createAccount('gray_f');
      await t.db
        .update(characters)
        .set({ firstName: 'Salamander' })
        .where(eq(characters.id, natsu.characterId));

      const find = async (search: string) =>
        (await list(admin.cookie, `?search=${encodeURIComponent(search)}`)).accounts.map(
          ({ login }) => login,
        );

      await expect(find('NATS')).resolves.toEqual(['natsu']);
      await expect(find('gray_f@example')).resolves.toEqual(['gray_f']);
      await expect(find('salam')).resolves.toEqual(['natsu']);
      await expect(find('_')).resolves.toEqual(['gray_f']);
      await expect(find('%')).resolves.toEqual([]);
      await expect(find('')).resolves.toEqual(['gray_f', 'natsu', 'admin']);
    });

    it('hides accounts that a Moderator cannot manage, also when searched for', async () => {
      const moderator = await createStaff('moderator');
      const admin = await createStaff('admin', 'mavis');
      await createPlayer('natsu');

      const all = await list(moderator.cookie);
      const searched = await list(moderator.cookie, `?search=${admin.email}`);

      expect(all.accounts.map(({ login }) => login)).toEqual(['natsu']);
      expect(all.total).toBe(1);
      expect(searched).toEqual({ accounts: [], total: 0 });
    });

    it('shows the rank and the state', async () => {
      const admin = await createStaff('admin');
      const natsu = await createPlayer('natsu');
      await t.register('gray');
      await actOn(admin, natsu.id, ['ban', 'restrict']);

      const { accounts } = await list(admin.cookie);

      expect(accounts).toMatchObject([
        { characters: [], isEmailVerified: false, login: 'gray', rank: 'player' },
        { isBanned: true, isEmailVerified: true, isRestricted: true, login: 'natsu' },
        { isBanned: false, isRestricted: false, login: 'admin', rank: 'admin' },
      ]);
    });

    it('is divided into pages', async () => {
      const admin = await createStaff('admin');
      await t.db.insert(users).values(
        Array.from({ length: 20 }, (_, index) => ({
          authProvider: 'local' as const,
          login: `extra-${index}`,
        })),
      );

      const first = await list(admin.cookie);
      const second = await list(admin.cookie, '?page=2');

      expect([first.accounts.length, first.total]).toEqual([20, 21]);
      expect(second.accounts.map(({ login }) => login)).toEqual(['admin']);
      expect((await t.get('/moderation/accounts?page=0', admin.cookie)).status).toBe(400);
    });
  });

  it('a ban works at once on an open session and can be lifted', async () => {
    const moderator = await createStaff('moderator');
    const natsu = await createPlayer('natsu');

    await actOn(moderator, natsu.id, ['ban']);

    await expect(me(natsu.cookie)).resolves.toMatchObject({ ban: REASON, permissions: [] });
    expect((await t.get('/characters/mine', natsu.cookie)).body).toMatchObject({
      code: 'ACCOUNT_BANNED',
    });
    await expect(details(moderator, natsu.id)).resolves.toMatchObject({ ban: REASON });

    await actOn(moderator, natsu.id, ['liftBan']);

    await expect(me(natsu.cookie)).resolves.toMatchObject({ ban: null });
    await t.get('/characters/mine', natsu.cookie).expect(200);
  });

  it('a ban needs a reason', async () => {
    const moderator = await createStaff('moderator');
    const natsu = await createPlayer('natsu');

    const response = await t
      .send('put', path(natsu.id, '/ban'), { reason: '  ' }, moderator.cookie)
      .expect(400);

    expect(response.body).toMatchObject({ fields: { reason: 'Podaj powód.' } });
  });

  it('a restriction works at once, tells the owner why and can be lifted', async () => {
    const moderator = await createStaff('moderator');
    const natsu = await createPlayer('natsu');

    await actOn(moderator, natsu.id, ['restrict']);
    await t
      .send(
        'put',
        path(natsu.id, '/restrictions/post.create'),
        { reason: 'Nowy powód' },
        moderator.cookie,
      )
      .expect(204);

    const restricted = await me(natsu.cookie);
    expect(restricted?.permissions).not.toContain('post.create');
    expect(restricted?.restrictions).toMatchObject([
      { permission: 'post.create', reason: 'Nowy powód' },
    ]);

    await actOn(moderator, natsu.id, ['liftRestriction']);

    const free = await me(natsu.cookie);
    expect(free?.permissions).toContain('post.create');
    expect(free?.restrictions).toEqual([]);
  });

  it.each(['user.ban', 'made.up'])('%s cannot be restricted', async (permission) => {
    const admin = await createStaff('admin');
    const natsu = await createPlayer('natsu');

    const response = await t.send(
      'put',
      path(natsu.id, `/restrictions/${permission}`),
      REASON,
      admin.cookie,
    );

    expect(response.status).toBe(400);
  });

  describe('sign-in details', () => {
    it('the owner is told about a new login', async () => {
      const moderator = await createStaff('moderator');
      const natsu = await createPlayer('natsu');

      await actOn(moderator, natsu.id, ['login']);

      expect(t.outbox.at(-1)).toMatchObject({ to: natsu.email });
      expect(t.outbox.at(-1)?.text).toContain('renamed');
      await expect(t.signIn('renamed')).resolves.toBeTruthy();
    });

    it('a new address has to be confirmed by a link', async () => {
      const admin = await createStaff('admin');
      const natsu = await createPlayer('natsu');

      await actOn(admin, natsu.id, ['email']);
      await expect(details(admin, natsu.id)).resolves.toMatchObject({
        email: natsu.email,
        pendingEmail: NEW_EMAIL,
      });
      await t
        .send('post', '/auth/confirm-email-change', { token: t.getToken(NEW_EMAIL) })
        .expect(204);

      await expect(details(admin, natsu.id)).resolves.toMatchObject({
        email: NEW_EMAIL,
        pendingEmail: null,
      });
      expect(t.outbox.at(-1)?.to).toBe(natsu.email);
    });

    it('a mistyped address of a new account can be corrected without writing to it', async () => {
      const admin = await createStaff('admin');
      const typo = await t.register('natsu');
      const [user] = await t.db.select().from(users).where(eq(users.email, typo));

      await actOn(admin, user!.id, ['email']);
      await t
        .send('post', '/auth/confirm-email-change', { token: t.getToken(NEW_EMAIL) })
        .expect(204);

      expect(t.outbox.at(-1)?.to).toBe(NEW_EMAIL);
      await expect(t.signIn('natsu')).resolves.toBeTruthy();
    });

    it('a password is reset by its owner, with a link', async () => {
      const admin = await createStaff('admin');
      const natsu = await createPlayer('natsu');

      await actOn(admin, natsu.id, ['resetPassword']);
      await t
        .send('post', '/auth/reset-password', {
          password: 'Nowa-Smocza-Luska-27',
          token: t.getToken(natsu.email),
        })
        .expect(204);

      await expect(me(natsu.cookie)).resolves.toBeNull();
      await expect(t.signIn('natsu', 'Nowa-Smocza-Luska-27')).resolves.toBeTruthy();
    });

    it('a Google account has nothing to change', async () => {
      const admin = await createStaff('admin');
      const natsu = await createPlayer('natsu');
      await t.db
        .update(users)
        .set({ authProvider: 'google', googleId: 'google-1', login: null, password: null })
        .where(eq(users.id, natsu.id));

      await expect(actOn(admin, natsu.id, ['login', 'email', 'resetPassword'])).resolves.toEqual({
        email: 403,
        login: 403,
        resetPassword: 403,
      });
    });
  });

  it('a deleted account loses access and frees its login and address, but keeps characters', async () => {
    const admin = await createStaff('admin');
    const natsu = await createPlayer('natsu');
    await actOn(admin, natsu.id, ['resetPassword']);
    const token = t.getToken(natsu.email);

    await actOn(admin, natsu.id, ['delete']);

    await expect(me(natsu.cookie)).resolves.toBeNull();
    expect(await t.db.$count(sessions, eq(sessions.userId, natsu.id))).toBe(0);
    await t.send('post', '/auth/reset-password', { password: PASSWORD, token }).expect(400);
    expect((await t.get(path(natsu.id), admin.cookie)).status).toBe(404);
    const [row] = await t.db.select().from(users).where(eq(users.id, natsu.id));
    expect(row).toMatchObject({ email: null, googleId: null, login: null, password: null });
    const again = await t.createAccount('natsu');
    const taken = await t.send('post', '/characters', { firstName: 'natsu' }, again.cookie);
    expect(taken.body).toMatchObject({ code: 'NAME_TAKEN' });
  });

  it.each([
    ['pending', 'draft'],
    ['final_pending', 'story_approved'],
  ] as const)('a %s card of a deleted account goes back to %s', async (status, expected) => {
    const admin = await createStaff('admin');
    const natsu = await createPlayer('natsu');
    await t.db
      .update(characters)
      .set({ status, submittedAt: new Date() })
      .where(eq(characters.id, natsu.characterId));
    const getQueue = async () =>
      (await t.get('/characters/pending', admin.cookie).expect(200)).body as object[];
    expect(await getQueue()).toHaveLength(1);

    await actOn(admin, natsu.id, ['delete']);

    expect(await getQueue()).toEqual([]);
    const [card] = await t.db.select().from(characters).where(eq(characters.id, natsu.characterId));
    expect(card!.status).toBe(expected);
  });

  describe('staff profiles', () => {
    const assign = (actor: Account, id: string, role: string, firstName = 'MG Selene') =>
      t.send('post', path(id, '/staff-profiles'), { firstName, role }, actor.cookie);

    const changeRole = (actor: Account, target: Account & { characterId: string }, role: string) =>
      t.send(
        'put',
        path(target.id, `/staff-profiles/${target.characterId}/role`),
        { role },
        actor.cookie,
      );

    it('are ready to use and do not replace the active character', async () => {
      const admin = await createStaff('admin');
      const natsu = await createPlayer('natsu');
      const gray = await t.createAccount('gray');

      const first = await assign(admin, natsu.id, 'game_master').expect(201);
      await assign(admin, gray.id, 'moderator', 'Moderacja').expect(201);

      expect(first.body).toMatchObject({ role: 'game_master', status: 'approved' });
      expect((await me(natsu.cookie))?.activeCharacter?.role).toBe('player');
      expect((await me(gray.cookie))?.permissions).toContain('user.ban');
    });

    it('an Administrator may add one to the own account', async () => {
      const admin = await createStaff('admin');

      const response = await assign(admin, admin.id, 'game_master');

      expect(response.status).toBe(201);
    });

    it('need a confirmed address, a free name and a staff role', async () => {
      const admin = await createStaff('admin');
      const natsu = await createPlayer('natsu');
      const [unverified] = await t.db
        .select()
        .from(users)
        .where(eq(users.email, await t.register('gray')));

      const responses = [
        await assign(admin, unverified!.id, 'moderator'),
        await assign(admin, natsu.id, 'moderator', 'Natsu'),
        await assign(admin, natsu.id, 'player'),
      ];

      expect(responses.map(({ status }) => status)).toEqual([409, 409, 400]);
      expect(responses[1]!.body).toMatchObject({
        fields: { firstName: expect.any(String) as string },
      });
    });

    it('a changed role works at once', async () => {
      const admin = await createStaff('admin');
      const moderator = await createStaff('moderator');

      await changeRole(admin, moderator, 'game_master').expect(204);

      const user = await me(moderator.cookie);
      expect(user?.activeCharacter?.role).toBe('game_master');
      expect(user?.permissions).not.toContain('user.ban');
    });

    it('the profile in use, player characters and other accounts are out of reach', async () => {
      const admin = await createStaff('admin');
      const moderator = await createStaff('moderator');
      const natsu = await createPlayer('natsu');

      const statuses = [
        (await changeRole(admin, admin, 'moderator')).status,
        (await changeRole(admin, natsu, 'moderator')).status,
        (await changeRole(admin, { ...natsu, characterId: moderator.characterId }, 'admin')).status,
      ];

      expect(statuses).toEqual([403, 404, 404]);
    });

    it('only an Administrator hands them out', async () => {
      const moderator = await createStaff('moderator');
      const natsu = await createPlayer('natsu');

      const statuses = [
        (await assign(moderator, natsu.id, 'game_master')).status,
        (await changeRole(moderator, moderator, 'admin')).status,
      ];

      expect(statuses).toEqual([403, 403]);
    });
  });
});
