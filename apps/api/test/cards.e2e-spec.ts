import { mkdir, readdir, rm } from 'node:fs/promises';

import type {
  CharacterName,
  CharacterSource,
  CharacterStatus,
  CharacterSummary,
  StaffRoleKey,
} from '@mageguildwars/contracts';
import { characters, eq, guilds } from '@mageguildwars/db';

import { CharactersService } from '../src/characters/characters.service';
import { createTestApp, type TestApp } from './support/test-app';

const UPLOADS_DIR = process.env.UPLOADS_DIR!;
const LINK = 'https://example.test/avatar.png';
const PNG = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.alloc(100)]);
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

type Values = Partial<typeof characters.$inferInsert>;

describe('character cards (e2e)', () => {
  let t: TestApp;
  let guildId: string;

  const avatarFile = (content = PNG) => ({ content, field: 'avatarFile' });

  const setCard = (id: string, values: Values) =>
    t.db.update(characters).set(values).where(eq(characters.id, id));

  const createPlayer = async (login: string, status: CharacterStatus = 'draft', name = login) => {
    const account = await t.createAccount(login);
    const response = await t
      .send('post', '/characters', { firstName: name }, account.cookie)
      .expect(201);
    const { id } = response.body as CharacterSummary;
    await setCard(id, { status });

    return { accountId: account.id, cookie: account.cookie, id };
  };

  const createStaff = async (login: string, role: StaffRoleKey) => {
    const account = await t.createAccount(login);
    const profile = await t.app
      .get(CharactersService, { strict: false })
      .createStaff(account.id, { firstName: login, role });

    return { accountId: account.id, cookie: account.cookie, id: profile.id };
  };

  const save = (
    id: string,
    fields: Record<string, string>,
    cookie: string,
    file?: ReturnType<typeof avatarFile>,
  ) => t.sendForm('put', `/characters/${id}`, fields, { cookie, file });

  const getSource = async (id: string, cookie: string) =>
    (await t.get(`/characters/${id}/source`, cookie).expect(200)).body as CharacterSource;

  const search = async (text: string, cookie: string) =>
    (
      (await t.get(`/characters?search=${encodeURIComponent(text)}`, cookie).expect(200))
        .body as CharacterName[]
    ).map(({ firstName }) => firstName);

  const fieldError = (field: string) => ({
    code: 'VALIDATION_FAILED',
    fields: { [field]: expect.any(String) as string },
  });

  beforeAll(async () => {
    t = await createTestApp();
  });

  beforeEach(async () => {
    await t.reset();
    await rm(UPLOADS_DIR, { force: true, recursive: true });
    await mkdir(UPLOADS_DIR);
    const [guild] = await t.db
      .insert(guilds)
      .values({ crest: LINK, description: 'Opis', name: 'Fairy Tail' })
      .returning();
    guildId = guild!.id;
  });

  afterAll(async () => {
    await t.app.close();
    await rm(UPLOADS_DIR, { force: true, recursive: true });
  });

  it('saves only the fields that were sent', async () => {
    const { cookie, id } = await createPlayer('Natsu');
    const fields = {
      avatar: LINK,
      backstory: '[b]Syn smoka[/b]',
      birthDate: 'X767',
      guildId,
      guildTitle: 'Mag',
      lastName: 'Dragneel',
    };

    await save(id, fields, cookie).expect(204);
    await save(id, { birthDate: '', origin: 'Magnolia' }, cookie).expect(204);

    expect(await getSource(id, cookie)).toMatchObject({
      ...fields,
      appearance: null,
      birthDate: null,
      firstName: 'Natsu',
      origin: 'Magnolia',
      status: 'draft',
    });
  });

  it('a name has to stay unique', async () => {
    await createPlayer('Gray');
    const { cookie, id } = await createPlayer('Natsu');

    const response = await save(id, { firstName: 'gray' }, cookie, avatarFile()).expect(409);

    expect(response.body).toMatchObject({
      code: 'NAME_TAKEN',
      fields: { firstName: expect.any(String) as string },
    });
    expect(await readdir(UPLOADS_DIR)).toEqual([]);
  });

  it.each([
    ['guildId', { guildId: UNKNOWN_ID }],
    ['guildId', { guildId: 'fairy-tail' }],
    ['lastName', { lastName: 'D<b>' }],
    ['backstory', { backstory: '[b]Syn smoka' }],
    ['signature', { signature: 'x'.repeat(1001) }],
    ['trivia', { trivia: `[gildia=${UNKNOWN_ID}]Sekret[/gildia]` }],
  ])('rejects a wrong %s', async (field, fields) => {
    const { cookie, id } = await createPlayer('Natsu');

    const response = await save(id, fields, cookie).expect(400);

    expect(response.body).toMatchObject(fieldError(field));
  });

  it('only a draft may lack the required fields', async () => {
    const { cookie, id } = await createPlayer('Natsu');
    await save(id, { appearance: 'Różowe włosy', trivia: 'Lubi ogień' }, cookie).expect(204);
    await save(id, { appearance: '' }, cookie).expect(204);
    await setCard(id, { appearance: 'Różowe włosy', status: 'approved' });

    const response = await save(id, { appearance: '' }, cookie).expect(400);

    expect(response.body).toMatchObject(fieldError('appearance'));
    await save(id, { backstory: '', trivia: '' }, cookie).expect(204);
    expect(await getSource(id, cookie)).toMatchObject({
      appearance: 'Różowe włosy',
      trivia: null,
    });
  });

  it('the owner changes only the description of an approved card and nothing in a pending one', async () => {
    const { cookie, id } = await createPlayer('Natsu', 'approved');

    await save(id, { signature: 'Pali się!' }, cookie).expect(204);
    await save(id, { lastName: 'Dragneel' }, cookie).expect(403);
    await save(id, { lastName: 'Dragneel', signature: 'Nowa' }, cookie).expect(403);
    expect(await getSource(id, cookie)).toMatchObject({ lastName: null, signature: 'Pali się!' });

    await setCard(id, { status: 'pending' });
    const pending = await t.get(`/characters/${id}/source`, cookie).expect(403);
    expect((pending.body as { message: string }).message).toContain('czeka na zatwierdzenie');
    await save(id, { signature: 'Nowa' }, cookie, avatarFile()).expect(403);
    expect(await readdir(UPLOADS_DIR)).toEqual([]);
  });

  it('other players and inactive characters cannot open a card', async () => {
    const natsu = await createPlayer('Natsu', 'approved');
    const gray = await createPlayer('Gray');
    const second = await t
      .send('post', '/characters', { firstName: 'Happy' }, natsu.cookie)
      .expect(201);

    await t.get(`/characters/${natsu.id}/source`, gray.cookie).expect(404);
    await save(natsu.id, { signature: 'Gray' }, gray.cookie).expect(404);
    await t.get(`/characters/${natsu.id}/source`).expect(401);
    await t
      .get(`/characters/${(second.body as CharacterSummary).id}/source`, natsu.cookie)
      .expect(404);
    await setCard(natsu.id, { deletedAt: new Date() });
    const deleted = await t.get(`/characters/${natsu.id}/source`, natsu.cookie).expect(404);
    expect(deleted.body).toMatchObject({ code: 'NOT_FOUND' });
  });

  it('a Moderator edits every submitted card, but no drafts and no other staff profiles', async () => {
    const moderator = await createStaff('Erza', 'moderator');
    const colleague = await createStaff('Mirajane', 'moderator');
    const player = await createPlayer('Natsu', 'approved');
    await setCard(player.id, { userId: colleague.accountId });

    await save(player.id, { guildId, lastName: 'Dragneel' }, moderator.cookie).expect(204);
    expect(await getSource(player.id, moderator.cookie)).toMatchObject({ lastName: 'Dragneel' });

    await setCard(player.id, { status: 'draft' });
    await t.get(`/characters/${player.id}/source`, moderator.cookie).expect(404);
    await t.get(`/characters/${colleague.id}/source`, moderator.cookie).expect(404);
  });

  it('a staff profile has only a name, an avatar and a signature', async () => {
    const admin = await createStaff('Mavis', 'admin');
    const master = await createStaff('Selene', 'game_master');

    await save(master.id, { avatar: LINK, signature: 'MG' }, master.cookie).expect(204);
    await save(master.id, { firstName: 'Luna' }, master.cookie).expect(403);
    await save(master.id, { backstory: 'Historia' }, admin.cookie).expect(403);
    await save(master.id, { firstName: 'Luna', signature: '' }, admin.cookie).expect(204);

    expect(await getSource(master.id, admin.cookie)).toMatchObject({
      avatar: LINK,
      editableFields: ['firstName', 'avatar', 'signature'],
      firstName: 'Luna',
      signature: null,
    });
  });

  it('a replaced avatar disappears from the disk, an empty field keeps the current one', async () => {
    const { cookie, id } = await createPlayer('Natsu');
    await save(id, { avatar: LINK }, cookie, avatarFile()).expect(204);
    const { avatar } = await getSource(id, cookie);
    expect(avatar).toMatch(/^\/files\/[\w-]+\.png$/);

    await save(id, { avatar: '' }, cookie).expect(204);
    expect((await getSource(id, cookie)).avatar).toBe(avatar);

    await save(id, {}, cookie, avatarFile()).expect(204);
    expect((await getSource(id, cookie)).avatar).not.toBe(avatar);
    expect(await readdir(UPLOADS_DIR)).toHaveLength(1);

    await save(id, { avatar: LINK }, cookie).expect(204);
    expect(await readdir(UPLOADS_DIR)).toEqual([]);
  });

  describe('[dla] and [misja]', () => {
    it('one fragment may name several approved characters', async () => {
      const { cookie, id } = await createPlayer('Natsu');
      const gray = await createPlayer('Gray', 'approved');
      const erza = await createPlayer('Erza', 'approved');
      const saveFor = (...ids: string[]) =>
        save(id, { trivia: `[dla=${ids.join(',')}]Sekret[/dla]` }, cookie);

      await saveFor(gray.id, erza.id).expect(204);
      const unknown = await saveFor(gray.id, UNKNOWN_ID).expect(400);
      expect(unknown.body).toMatchObject(fieldError('trivia'));

      // A character deleted later does not block the text, unlike one that was never approved
      await setCard(gray.id, { deletedAt: new Date() });
      await saveFor(gray.id, erza.id).expect(204);
      await setCard(erza.id, { status: 'draft' });
      await saveFor(gray.id, erza.id).expect(400);
    });

    it('[misja] can be added only by the staff to their own text', async () => {
      const note = '[misja]Plan[/misja]';
      const admin = await createStaff('Mavis', 'admin');
      const master = await createStaff('Selene', 'game_master');
      const player = await createPlayer('Natsu', 'approved');

      for (const { cookie } of [player, admin]) {
        const response = await save(player.id, { signature: note }, cookie).expect(400);
        expect(response.body).toMatchObject(fieldError('signature'));
      }

      await save(master.id, { signature: note }, master.cookie).expect(204);
      await save(master.id, { signature: `${note} MG` }, admin.cookie).expect(204);
      await save(master.id, { signature: note + note }, admin.cookie).expect(400);
    });
  });

  describe('search', () => {
    it('ignores accents and puts names that start with the text first', async () => {
      const { cookie } = await createPlayer('ryu', 'approved', 'Ryū');
      await createPlayer('lucja', 'approved', 'Łucja');
      await createPlayer('aryuna', 'approved', 'Aryuna');
      const selene = await createPlayer('selene', 'approved', 'Mała Selene');
      await setCard(selene.id, { lastName: 'Żuk' });

      expect(await search('ryu', cookie)).toEqual(['Ryū', 'Aryuna']);
      expect(await search('RYŪ', cookie)).toEqual(['Ryū', 'Aryuna']);
      expect(await search('lucja', cookie)).toEqual(['Łucja']);
      expect(await search('mala selene zuk', cookie)).toEqual(['Mała Selene']);
      expect(await search('%', cookie)).toEqual([]);
    });

    it('finds only approved characters that are not deleted', async () => {
      const { cookie } = await createStaff('Mavis', 'admin');
      await createPlayer('Natsu', 'draft', 'Mav szkic');
      await createPlayer('Gray', 'pending', 'Mav czeka');
      const deleted = await createPlayer('Erza', 'approved', 'Mav usunięta');
      await setCard(deleted.id, { deletedAt: new Date() });

      expect(await search('mav', cookie)).toEqual(['Mavis']);
      await t.get('/characters?search=mav').expect(401);
      await t.get('/characters?search=', cookie).expect(400);
    });

    it('lists names of approved characters', async () => {
      const { cookie, id } = await createPlayer('Natsu', 'approved');
      const draft = await createPlayer('Gray');

      const names = await t.get(`/characters/names?ids=${id},${draft.id}`, cookie).expect(200);

      expect(names.body).toEqual([{ firstName: 'Natsu', id, lastName: null, role: 'player' }]);
      await t.get('/characters/names?ids=natsu', cookie).expect(400);
    });
  });
});
