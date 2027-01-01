import type {
  CharacterName,
  CharacterSummary,
  CurrentUser,
  GuildDetails,
  StaffRoleKey,
} from '@mageguildwars/contracts';
import {
  characters,
  eq,
  guilds,
  permissions,
  rolePermissions,
  roles,
  userRestrictions,
} from '@mageguildwars/db';

import { CharactersService } from '../src/characters/characters.service';
import { PermissionsService } from '../src/permissions/permissions.service';
import { createTestApp, type TestApp } from './support/test-app';

describe('characters and permissions (e2e)', () => {
  let t: TestApp;

  const createCharacter = async (cookie: string, firstName: string) =>
    (await t.send('post', '/characters', { firstName }, cookie).expect(201))
      .body as CharacterSummary;

  const me = async (cookie: string) =>
    ((await t.get('/auth/me', cookie).expect(200)).body as { user: CurrentUser }).user;

  beforeAll(async () => {
    t = await createTestApp();
  });

  beforeEach(() => t.reset());

  afterAll(() => t.app.close());

  it('the first character becomes active, the next one does not', async () => {
    const { cookie } = await t.createAccount('natsu');
    expect((await me(cookie)).permissions).not.toContain('post.create');

    const first = await createCharacter(cookie, 'Natsu');
    const second = await createCharacter(cookie, 'Gray');

    expect(first).toMatchObject({ firstName: 'Natsu', role: 'player', status: 'draft' });
    const user = await me(cookie);
    expect(user.activeCharacter).toEqual(first);
    expect(user.permissions).toContain('post.create');
    const mine = await t.get('/characters/mine', cookie).expect(200);
    expect(mine.body).toEqual([first, second]);
  });

  it('names are unique regardless of letter case until the character is deleted', async () => {
    const { cookie } = await t.createAccount('natsu');
    const { id } = await createCharacter(cookie, 'Łucja');

    const taken = await t.send('post', '/characters', { firstName: 'łUCJA' }, cookie).expect(409);
    expect(taken.body).toMatchObject({ code: 'NAME_TAKEN' });

    await t.db.update(characters).set({ deletedAt: new Date() }).where(eq(characters.id, id));
    await createCharacter(cookie, 'łucja');
  });

  it('a deleted active character gives no permissions', async () => {
    const { cookie } = await t.createAccount('natsu');
    const { id } = await createCharacter(cookie, 'Natsu');
    await t.db.update(characters).set({ deletedAt: new Date() }).where(eq(characters.id, id));

    const user = await me(cookie);

    expect(user.activeCharacter).toBeNull();
    expect(user.permissions).not.toContain('post.create');
  });

  it('only an own character can be activated', async () => {
    const owner = await t.createAccount('natsu');
    await createCharacter(owner.cookie, 'Natsu');
    const second = await createCharacter(owner.cookie, 'Gray');
    const stranger = await t.createAccount('zeref');
    const path = '/users/me/active-character';

    await t.send('put', path, { characterId: second.id }, stranger.cookie).expect(404);
    await t.send('put', path, { characterId: second.id }, owner.cookie).expect(204);

    expect((await me(owner.cookie)).activeCharacter).toEqual(second);
    expect((await me(stranger.cookie)).activeCharacter).toBeNull();
  });

  it('a restriction blocks the endpoint', async () => {
    const { cookie, id } = await t.createAccount('natsu');
    const [permission] = await t.db
      .select()
      .from(permissions)
      .where(eq(permissions.key, 'character.create'));
    await t.db
      .insert(userRestrictions)
      .values({ createdBy: id, permissionId: permission!.id, reason: 'Test', userId: id });

    const response = await t
      .send('post', '/characters', { firstName: 'Natsu' }, cookie)
      .expect(403);

    expect(response.body).toMatchObject({ code: 'FORBIDDEN' });
  });

  it('a repeated seed keeps ids and repairs the matrix', async () => {
    const seed = () => t.app.get(PermissionsService, { strict: false }).syncMatrix();
    const readRoles = () => t.db.select().from(roles).orderBy(roles.key);
    const before = { matrix: await t.db.$count(rolePermissions), roles: await readRoles() };
    await t.db.insert(permissions).values({ description: 'Old', key: 'old.permission' });
    await t.db.delete(rolePermissions).where(eq(rolePermissions.roleId, before.roles[0]!.id));

    await seed();

    expect(await readRoles()).toEqual(before.roles);
    expect(await t.db.$count(rolePermissions)).toBe(before.matrix);
    expect(await t.db.$count(permissions, eq(permissions.key, 'old.permission'))).toBe(0);
  });

  it('the first Administrator can be created only once', async () => {
    const { cookie, id } = await t.createAccount('mavis');
    await createCharacter(cookie, 'Mavis');
    const service = t.app.get(CharactersService, { strict: false });

    await service.createFirstAdmin(id, 'Administracja');

    const user = await me(cookie);
    expect(user.activeCharacter).toMatchObject({ role: 'admin', status: 'approved' });
    expect(user.permissions).toContain('character.role.assign');
    await expect(service.createFirstAdmin(id, 'Druga')).rejects.toThrow('already exists');
  });

  describe('deleting', () => {
    const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

    const createStaff = async (role: StaffRoleKey, login: string = role.replace('_', '-')) => {
      const account = await t.createAccount(login);
      const { id } = await t.app
        .get(CharactersService, { strict: false })
        .createStaff(account.id, { firstName: login, role });

      return { ...account, characterId: id };
    };

    const remove = (id: string, cookie: string) =>
      t.send('delete', `/characters/${id}`, {}, cookie);

    it('an account moves on to its oldest remaining character', async () => {
      const admin = await createStaff('admin');
      const { cookie } = await t.createAccount('natsu');
      const first = await createCharacter(cookie, 'Natsu');
      const second = await createCharacter(cookie, 'Gray');
      const third = await createCharacter(cookie, 'Erza');

      await remove(third.id, admin.cookie).expect(204);
      expect((await me(cookie)).activeCharacter).toEqual(first);

      await remove(first.id, admin.cookie).expect(204);
      expect((await me(cookie)).activeCharacter).toEqual(second);
      expect((await t.get('/characters/mine', cookie).expect(200)).body).toEqual([second]);
      const path = '/users/me/active-character';
      await t.send('put', path, { characterId: first.id }, cookie).expect(404);
    });

    it('without any character left the next one becomes active and may take the name', async () => {
      const admin = await createStaff('admin');
      const { cookie } = await t.createAccount('natsu');
      const { id } = await createCharacter(cookie, 'Natsu');

      await remove(id, admin.cookie).expect(204);

      const user = await me(cookie);
      expect(user.activeCharacter).toBeNull();
      expect(user.permissions).not.toContain('post.create');
      const next = await createCharacter(cookie, 'Natsu');
      expect((await me(cookie)).activeCharacter).toEqual(next);
    });

    it('characters created or chosen at the same time leave no deleted one active', async () => {
      const admin = await createStaff('admin');
      const { cookie } = await t.createAccount('natsu');
      const first = await createCharacter(cookie, 'Natsu');

      const [, created] = await Promise.all([
        remove(first.id, admin.cookie).expect(204),
        createCharacter(cookie, 'Gray'),
      ]);
      expect((await me(cookie)).activeCharacter).toEqual(created);

      const third = await createCharacter(cookie, 'Erza');
      await Promise.all([
        remove(third.id, admin.cookie).expect(204),
        t.send('put', '/users/me/active-character', { characterId: third.id }, cookie),
      ]);
      expect((await me(cookie)).activeCharacter).toEqual(created);
    });

    it('takes the character out of the guild, the queue, the search and its card', async () => {
      const admin = await createStaff('admin');
      const { cookie } = await t.createAccount('natsu');
      const approved = await createCharacter(cookie, 'Natsu');
      const pending = await createCharacter(cookie, 'Gray');
      const [guild] = await t.db
        .insert(guilds)
        .values({ crest: 'https://example.test/a.png', description: 'Opis', name: 'Fairy Tail' })
        .returning();
      const values = { guildId: guild!.id, submittedAt: new Date() };
      await t.db
        .update(characters)
        .set({ ...values, status: 'approved' })
        .where(eq(characters.id, approved.id));
      await t.db
        .update(characters)
        .set({ ...values, status: 'pending' })
        .where(eq(characters.id, pending.id));

      await remove(approved.id, admin.cookie).expect(204);
      await remove(pending.id, admin.cookie).expect(204);

      const { members } = (await t.get(`/guilds/${guild!.id}`).expect(200)).body as GuildDetails;
      expect(members).toEqual([]);
      expect((await t.get('/characters/pending', admin.cookie).expect(200)).body).toEqual([]);
      const found = await t.get('/characters?search=natsu', admin.cookie).expect(200);
      expect(found.body).toEqual([]);
      await t.get(`/characters/${approved.id}/card`, admin.cookie).expect(404);
      // Hidden fragments may still name it
      const names = await t.get(`/characters/names?ids=${approved.id}`, admin.cookie).expect(200);
      expect((names.body as CharacterName[])[0]).toMatchObject({
        firstName: 'Natsu',
        isDeleted: true,
      });
    });

    it('a staff profile loses its permissions at once', async () => {
      const admin = await createStaff('admin');
      const moderator = await createStaff('moderator');

      await remove(moderator.characterId, admin.cookie).expect(204);

      expect((await me(moderator.cookie)).permissions).not.toContain('user.ban');
    });

    it('works on other characters of the own account, but not on the one in use', async () => {
      const admin = await createStaff('admin');
      const spare = await createCharacter(admin.cookie, 'Mavis');

      await remove(admin.characterId, admin.cookie).expect(403);
      await remove(spare.id, admin.cookie).expect(204);

      expect((await me(admin.cookie)).activeCharacter?.role).toBe('admin');
    });

    it('reaches characters of a deleted account', async () => {
      const admin = await createStaff('admin');
      const natsu = await t.createAccount('natsu');
      const { id } = await createCharacter(natsu.cookie, 'Natsu');
      await t.send('delete', `/moderation/accounts/${natsu.id}`, {}, admin.cookie).expect(204);

      await remove(id, admin.cookie).expect(204);

      expect(await t.db.$count(characters, eq(characters.id, id))).toBe(1);
    });

    it('is only for an Administrator and only once', async () => {
      const admin = await createStaff('admin');
      const moderator = await createStaff('moderator');
      const natsu = await t.createAccount('natsu');
      const { id } = await createCharacter(natsu.cookie, 'Natsu');

      const statuses = [
        (await remove(id, '')).status,
        (await remove(id, natsu.cookie)).status,
        (await remove(id, moderator.cookie)).status,
        (await remove(id, admin.cookie)).status,
        (await remove(id, admin.cookie)).status,
        (await remove(UNKNOWN_ID, admin.cookie)).status,
      ];

      expect(statuses).toEqual([401, 403, 403, 204, 404, 404]);
    });
  });
});
