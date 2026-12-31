import type {
  AccountProfile,
  CharacterSummary,
  CurrentUser,
  PermissionKey,
} from '@mageguildwars/contracts';
import {
  characters,
  emailTokens,
  eq,
  permissions,
  userRestrictions,
  users,
} from '@mageguildwars/db';

import { CleanupService } from '../src/auth/cleanup.service';
import { createTestApp, PASSWORD, type TestApp } from './support/test-app';

const NEW_PASSWORD = 'Nowa-Smocza-Luska-27';
const NEW_EMAIL = 'new@example.test';

describe('own account (e2e)', () => {
  let t: TestApp;

  const me = async (cookie: string) =>
    ((await t.get('/auth/me', cookie).expect(200)).body as { user: CurrentUser | null }).user;

  const changePassword = (cookie: string, currentPassword = PASSWORD) =>
    t.send('put', '/users/me/password', { currentPassword, password: NEW_PASSWORD }, cookie);

  const changeLogin = (cookie: string, login: string) =>
    t.send('put', '/users/me/login', { login }, cookie);

  const changeEmail = (cookie: string, email = NEW_EMAIL, currentPassword = PASSWORD) =>
    t.send('put', '/users/me/email', { currentPassword, email }, cookie);

  const confirmEmail = (token: string) => t.send('post', '/auth/confirm-email-change', { token });

  const getChangeStatuses = async (cookie: string) => [
    (await changeLogin(cookie, 'salamander')).status,
    (await changeEmail(cookie)).status,
    (await changePassword(cookie)).status,
  ];

  const restrict = async (userId: string, key: PermissionKey) => {
    const [permission] = await t.db.select().from(permissions).where(eq(permissions.key, key));
    await t.db
      .insert(userRestrictions)
      .values({ createdBy: userId, permissionId: permission!.id, reason: 'Test', userId });
  };

  beforeAll(async () => {
    t = await createTestApp();
  });

  beforeEach(() => t.reset());

  afterAll(() => t.app.close());

  describe('password', () => {
    it('is replaced and only the current session survives', async () => {
      const { cookie } = await t.createAccount('natsu');
      const otherCookie = await t.signIn('natsu');
      const stranger = await t.createAccount('gray');

      await changePassword(cookie).expect(204);

      await expect(me(cookie)).resolves.toMatchObject({ login: 'natsu' });
      await expect(me(otherCookie)).resolves.toBeNull();
      await expect(me(stranger.cookie)).resolves.toMatchObject({ login: 'gray' });
      await t.send('post', '/auth/login', { identifier: 'natsu', password: PASSWORD }).expect(401);
      await expect(t.signIn('natsu', NEW_PASSWORD)).resolves.toBeTruthy();
    });

    it('stays when the current one is wrong', async () => {
      const { cookie } = await t.createAccount('natsu');

      const response = await changePassword(cookie, 'wrong').expect(400);

      expect(response.body).toMatchObject({
        code: 'WRONG_PASSWORD',
        fields: { currentPassword: expect.any(String) as string },
      });
      await expect(t.signIn('natsu')).resolves.toBeTruthy();
    });
  });

  describe('login', () => {
    it('can be used to sign in right after the change', async () => {
      const { cookie } = await t.createAccount('natsu');

      await changeLogin(cookie, 'Salamander').expect(204);

      await expect(me(cookie)).resolves.toMatchObject({ login: 'Salamander' });
      await expect(t.signIn('salamander')).resolves.toBeTruthy();
    });

    it('must be free regardless of letter case, but the owner may change its case', async () => {
      const { cookie } = await t.createAccount('natsu');
      await t.createAccount('gray');

      const taken = await changeLogin(cookie, 'GRAY').expect(409);

      expect(taken.body).toMatchObject({ code: 'LOGIN_TAKEN' });
      await changeLogin(cookie, 'NATSU').expect(204);
    });
  });

  describe('e-mail', () => {
    it('changes after the link is clicked, and the old address is told about it', async () => {
      const { cookie, email } = await t.createAccount('natsu');
      await changeEmail(cookie).expect(204);
      await expect(me(cookie)).resolves.toMatchObject({ email, pendingEmail: NEW_EMAIL });
      await expect(t.signIn(email)).resolves.toBeTruthy();
      const token = t.getToken(NEW_EMAIL);

      await confirmEmail(token).expect(204);

      await expect(me(cookie)).resolves.toMatchObject({ email: NEW_EMAIL, pendingEmail: null });
      await expect(t.signIn(NEW_EMAIL)).resolves.toBeTruthy();
      expect(t.outbox.at(-1)?.to).toBe(email);
      expect(t.outbox.at(-1)?.text).not.toContain(NEW_EMAIL);
      await confirmEmail(token).expect(400);
    });

    it('needs the current password', async () => {
      const { cookie } = await t.createAccount('natsu');

      const response = await changeEmail(cookie, NEW_EMAIL, 'wrong').expect(400);

      expect(response.body).toMatchObject({ code: 'WRONG_PASSWORD' });
      await expect(me(cookie)).resolves.toMatchObject({ pendingEmail: null });
    });

    it('cannot be taken or the same as now', async () => {
      const { cookie, email } = await t.createAccount('natsu');
      const other = await t.createAccount('gray');

      const taken = await changeEmail(cookie, other.email).expect(409);
      const same = await changeEmail(cookie, email).expect(400);

      expect(taken.body).toMatchObject({ code: 'EMAIL_TAKEN' });
      expect(same.body).toMatchObject({ code: 'VALIDATION_FAILED' });
    });

    it('stays when someone takes the new address before the click', async () => {
      const { cookie, email } = await t.createAccount('natsu');
      await changeEmail(cookie, 'gray@example.test').expect(204);
      const token = t.getToken('gray@example.test');
      await t.register('gray');

      const response = await confirmEmail(token).expect(409);

      expect(response.body).toMatchObject({ code: 'EMAIL_TAKEN' });
      await expect(me(cookie)).resolves.toMatchObject({ email });
    });

    it('a repeated request replaces the previous link', async () => {
      const { cookie } = await t.createAccount('natsu');
      await changeEmail(cookie, 'typo@example.test').expect(204);
      await changeEmail(cookie).expect(204);

      const old = await confirmEmail(t.getToken('typo@example.test'));
      const current = await confirmEmail(t.getToken(NEW_EMAIL));
      expect([old.status, current.status]).toEqual([400, 204]);
    });

    it('a password change cancels it', async () => {
      const { cookie } = await t.createAccount('natsu');
      await changeEmail(cookie).expect(204);

      await changePassword(cookie).expect(204);

      await confirmEmail(t.getToken(NEW_EMAIL)).expect(400);
      await expect(me(cookie)).resolves.toMatchObject({ pendingEmail: null });
    });

    it('a password reset cancels it', async () => {
      const { cookie, email } = await t.createAccount('natsu');
      await changeEmail(cookie).expect(204);
      await t.send('post', '/auth/forgot-password', { email }).expect(204);

      await t
        .send('post', '/auth/reset-password', { password: NEW_PASSWORD, token: t.getToken(email) })
        .expect(204);

      await confirmEmail(t.getToken(NEW_EMAIL)).expect(400);
      const newCookie = await t.signIn('natsu', NEW_PASSWORD);
      await expect(me(newCookie)).resolves.toMatchObject({ email, pendingEmail: null });
    });

    it('confirming it disables a reset link sent to the old address', async () => {
      const { cookie, email } = await t.createAccount('natsu');
      await t.send('post', '/auth/forgot-password', { email }).expect(204);
      const resetToken = t.getToken(email);
      await changeEmail(cookie).expect(204);

      await confirmEmail(t.getToken(NEW_EMAIL)).expect(204);

      const response = await t.send('post', '/auth/reset-password', {
        password: NEW_PASSWORD,
        token: resetToken,
      });
      expect(response.status).toBe(400);
    });

    it('cleanup forgets an address that was not confirmed in time, and only that one', async () => {
      const late = await t.createAccount('natsu');
      const waiting = await t.createAccount('gray');
      await changeEmail(late.cookie).expect(204);
      await changeEmail(waiting.cookie, 'ice@example.test').expect(204);
      await t.db
        .update(emailTokens)
        .set({ expiresAt: new Date(Date.now() - 1000) })
        .where(eq(emailTokens.userId, late.id));

      await t.app.get(CleanupService, { strict: false }).run();

      await expect(me(late.cookie)).resolves.toMatchObject({ pendingEmail: null });
      await expect(me(waiting.cookie)).resolves.toMatchObject({ pendingEmail: 'ice@example.test' });
    });
  });

  it('restrictions block the changes', async () => {
    const { cookie, id } = await t.createAccount('natsu');
    await restrict(id, 'profile.edit.basic.own');
    await restrict(id, 'profile.password.change.own');

    await expect(getChangeStatuses(cookie)).resolves.toEqual([403, 403, 403]);
  });

  it('a Google account has nothing to change', async () => {
    const { cookie, id } = await t.createAccount('natsu');
    await t.db
      .update(users)
      .set({ authProvider: 'google', googleId: 'google-1', login: null, password: null })
      .where(eq(users.id, id));

    await expect(getChangeStatuses(cookie)).resolves.toEqual([403, 403, 403]);
  });

  describe('profile', () => {
    const createCharacter = async (cookie: string, firstName: string) => {
      const response = await t.send('post', '/characters', { firstName }, cookie).expect(201);
      return (response.body as CharacterSummary).id;
    };

    it('lists only approved characters and no sign-in details', async () => {
      const owner = await t.createAccount('natsu');
      const approvedId = await createCharacter(owner.cookie, 'Natsu');
      const deletedId = await createCharacter(owner.cookie, 'Happy');
      await createCharacter(owner.cookie, 'Szkic');
      await t.db
        .update(characters)
        .set({ status: 'approved' })
        .where(eq(characters.id, approvedId));
      await t.db
        .update(characters)
        .set({ deletedAt: new Date(), status: 'approved' })
        .where(eq(characters.id, deletedId));
      const viewer = await t.createAccount('gray');
      await createCharacter(viewer.cookie, 'Gray');

      const response = await t.get(`/users/${owner.id}`, viewer.cookie).expect(200);

      expect(response.body).toEqual({
        characters: [{ firstName: 'Natsu', id: approvedId, role: 'player', status: 'approved' }],
        id: owner.id,
      } satisfies AccountProfile);
    });

    it('is closed to guests and accounts without a character', async () => {
      const { cookie, id } = await t.createAccount('natsu');

      const guest = await t.get(`/users/${id}`);
      const withoutCharacter = await t.get(`/users/${id}`, cookie);
      expect([guest.status, withoutCharacter.status]).toEqual([401, 403]);
    });

    it('does not exist for unknown and deleted accounts', async () => {
      const { cookie } = await t.createAccount('natsu');
      await createCharacter(cookie, 'Natsu');
      const deleted = await t.createAccount('gray');
      await t.db.update(users).set({ deletedAt: new Date() }).where(eq(users.id, deleted.id));

      for (const id of [deleted.id, '00000000-0000-4000-8000-000000000000', 'not-an-id']) {
        const response = await t.get(`/users/${id}`, cookie);
        expect(response.status).toBe(404);
      }
    });
  });
});
