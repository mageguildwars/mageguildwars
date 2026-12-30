import type { CharacterSummary, CurrentUser } from '@mageguildwars/contracts';
import {
  characters,
  eq,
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
});
