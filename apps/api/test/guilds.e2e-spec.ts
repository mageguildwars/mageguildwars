import { mkdir, readdir, rm } from 'node:fs/promises';

import {
  type CharacterSummary,
  type CurrentUser,
  type GuildDetails,
  type GuildSource,
  type GuildSummary,
  IMAGE_MAX_BYTES,
} from '@mageguildwars/contracts';
import { characters, eq, users } from '@mageguildwars/db';

import { CharactersService } from '../src/characters/characters.service';
import { createTestApp, type TestApp } from './support/test-app';

const UPLOADS_DIR = process.env.UPLOADS_DIR!;
const LINK = 'https://example.test/crest.png';
const PNG = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.alloc(100)]);
const JPG = Buffer.concat([Buffer.from('ffd8ffe0', 'hex'), Buffer.alloc(100)]);
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

const FIELDS = {
  crest: LINK,
  description: 'Najgłośniejsza gildia [b]Fiore[/b].',
  headquarters: 'Magnolia',
  name: 'Fairy Tail',
};

describe('guilds (e2e)', () => {
  let t: TestApp;
  let admin: string;

  const crestFile = (content: Buffer) => ({ content, field: 'crestFile' });

  const createGuild = async (fields: Partial<typeof FIELDS> = {}, content?: Buffer) => {
    const response = await t
      .sendForm(
        'post',
        '/guilds',
        { ...FIELDS, ...fields },
        {
          cookie: admin,
          file: content && crestFile(content),
        },
      )
      .expect(201);

    return (response.body as { id: string }).id;
  };

  const getGuild = async (id: string, cookie = '') =>
    (await t.get(`/guilds/${id}`, cookie).expect(200)).body as GuildDetails;

  const createMember = async (login: string, guildId: string, status: 'approved' | 'pending') => {
    const account = await t.createAccount(login);
    const character = await t
      .send('post', '/characters', { firstName: login }, account.cookie)
      .expect(201);
    await t.db
      .update(characters)
      .set({ guildId, status, submittedAt: new Date() })
      .where(eq(characters.id, (character.body as CharacterSummary).id));

    return account;
  };

  beforeAll(async () => {
    t = await createTestApp();
  });

  beforeEach(async () => {
    await t.reset();
    await rm(UPLOADS_DIR, { force: true, recursive: true });
    await mkdir(UPLOADS_DIR);
    const { cookie, id } = await t.createAccount('mavis');
    await t.app.get(CharactersService, { strict: false }).createFirstAdmin(id, 'Administracja');
    admin = cookie;
  });

  afterAll(async () => {
    await t.app.close();
    await rm(UPLOADS_DIR, { force: true, recursive: true });
  });

  it('guests see the list and the page', async () => {
    const id = await createGuild();
    await createGuild({ headquarters: '', name: 'Ćma' });
    await createGuild({ name: 'Domus' });

    const list = (await t.get('/guilds').expect(200)).body as GuildSummary[];

    expect(list.map(({ name }) => name)).toEqual(['Ćma', 'Domus', 'Fairy Tail']);
    expect(list[0]!.headquarters).toBeNull();
    expect(list[2]).toEqual({
      crest: LINK,
      excerpt: 'Najgłośniejsza gildia Fiore.',
      headquarters: 'Magnolia',
      id,
      name: 'Fairy Tail',
    });
    expect(await getGuild(id)).toMatchObject({ crest: LINK, name: 'Fairy Tail' });
    await t.get(`/guilds/${UNKNOWN_ID}`).expect(404);
    await t.get('/guilds/fairy-tail').expect(404);
  });

  it('only an Administrator manages guilds', async () => {
    const id = await createGuild();
    const { cookie } = await createMember('natsu', id, 'approved');
    const options = { cookie, file: crestFile(PNG) };

    await t.sendForm('post', '/guilds', { ...FIELDS, name: 'Sabertooth' }, options).expect(403);
    await t.sendForm('put', `/guilds/${id}`, FIELDS, options).expect(403);
    await t.get(`/guilds/${id}/source`, cookie).expect(403);
    await t.get(`/guilds/${id}/source`).expect(401);

    expect(await readdir(UPLOADS_DIR)).toEqual([]);
    const source = (await t.get(`/guilds/${id}/source`, admin).expect(200)).body as GuildSource;
    expect(source.description).toBe(FIELDS.description);
  });

  it('names are unique regardless of letter case', async () => {
    await createGuild();
    const other = await createGuild({ name: 'Lamia Scale' });
    const fields = { ...FIELDS, name: 'fairy TAIL' };
    const options = { cookie: admin, file: crestFile(PNG) };

    const created = await t.sendForm('post', '/guilds', fields, options).expect(409);
    const updated = await t.sendForm('put', `/guilds/${other}`, fields, options).expect(409);

    for (const { body } of [created, updated]) {
      expect(body).toMatchObject({
        code: 'NAME_TAKEN',
        fields: { name: expect.any(String) as string },
      });
    }

    // Files sent with a rejected form do not stay on the disk
    expect(await readdir(UPLOADS_DIR)).toEqual([]);
  });

  it.each([
    ['name', { name: 'F' }],
    ['description', { description: ' ' }],
    ['description', { description: '[b]Fiore' }],
    ['description', { description: '[hide]Notatka[/hide]' }],
    ['description', { description: `[gildia=${UNKNOWN_ID}]Sekret[/gildia]` }],
    ['description', { description: `[dla=${UNKNOWN_ID}]Sekret[/dla]` }],
    ['crest', { crest: '' }],
    ['crest', { crest: 'javascript:alert(1)' }],
  ])('rejects a wrong %s', async (field, fields) => {
    const response = await t
      .sendForm('post', '/guilds', { ...FIELDS, ...fields }, { cookie: admin })
      .expect(400);

    expect(response.body).toMatchObject({
      code: 'VALIDATION_FAILED',
      fields: { [field]: expect.any(String) as string },
    });
  });

  describe('crest', () => {
    it('an uploaded file is served to everybody and disappears when replaced', async () => {
      const id = await createGuild({ crest: '' }, PNG);
      const { crest } = await getGuild(id);
      expect(crest).toMatch(/^\/files\/[\w-]+\.png$/);

      const served = await t.get(crest, admin).expect(200);
      expect(served.headers).toMatchObject({
        'cache-control': 'public, max-age=31536000, immutable',
        'content-type': 'image/png',
        'x-content-type-options': 'nosniff',
      });
      expect(served.headers['set-cookie']).toBeUndefined();
      expect(served.body).toEqual(PNG);

      const file = crestFile(JPG);
      await t.sendForm('put', `/guilds/${id}`, FIELDS, { cookie: admin, file }).expect(204);
      const replaced = await getGuild(id);
      expect(replaced.crest).toMatch(/\.jpg$/);
      await t.get(crest).expect(404);
      expect(await readdir(UPLOADS_DIR)).toHaveLength(1);

      await t.sendForm('put', `/guilds/${id}`, FIELDS, { cookie: admin }).expect(204);
      expect((await getGuild(id)).crest).toBe(LINK);
      expect(await readdir(UPLOADS_DIR)).toEqual([]);
    });

    it('stays when the form brings neither a link nor a file', async () => {
      const id = await createGuild({ crest: '' }, PNG);
      const { crest } = await getGuild(id);
      const fields = { ...FIELDS, crest: '', name: 'Fairy Tail z Magnolii' };

      await t.sendForm('put', `/guilds/${id}`, fields, { cookie: admin }).expect(204);

      expect(await getGuild(id)).toMatchObject({ crest, name: 'Fairy Tail z Magnolii' });
      await t.get(crest).expect(200);
    });

    it('rejects other formats and files over the limit', async () => {
      const send = (content: Buffer) =>
        t.sendForm('post', '/guilds', FIELDS, { cookie: admin, file: crestFile(content) });
      const biggest = Buffer.concat([PNG, Buffer.alloc(IMAGE_MAX_BYTES - PNG.length)]);

      const wrongType = await send(Buffer.from('GIF89a')).expect(400);
      expect(wrongType.body).toMatchObject({ fields: { crest: expect.any(String) as string } });
      const tooLarge = await send(Buffer.concat([biggest, Buffer.alloc(1)])).expect(413);
      expect((tooLarge.body as { message: string }).message).toContain('200 KB');
      expect(await readdir(UPLOADS_DIR)).toEqual([]);

      await send(biggest).expect(201);
    });

    it('a file of an unknown guild is not kept', async () => {
      const file = crestFile(PNG);

      await t.sendForm('put', `/guilds/${UNKNOWN_ID}`, FIELDS, { cookie: admin, file }).expect(404);

      expect(await readdir(UPLOADS_DIR)).toEqual([]);
    });

    it('files outside the directory cannot be read', async () => {
      const responses = await Promise.all(
        ['/files/..%2f..%2fpackage.json', '/files/'].map((path) => t.get(path)),
      );

      expect(responses.map(({ status }) => status)).toEqual([404, 404]);
    });
  });

  it('lists only approved characters as members', async () => {
    const id = await createGuild();
    await createMember('natsu', id, 'approved');
    await createMember('romeo', id, 'pending');
    await createMember('erza', id, 'approved');
    await createMember('lisanna', id, 'approved');
    await t.db
      .update(characters)
      .set({ guildTitle: 'Mag' })
      .where(eq(characters.firstName, 'erza'));
    await t.db
      .update(characters)
      .set({ deletedAt: new Date() })
      .where(eq(characters.firstName, 'lisanna'));

    const { members } = await getGuild(id);

    expect(members.map(({ firstName, guildTitle }) => [firstName, guildTitle])).toEqual([
      ['erza', 'Mag'],
      ['natsu', null],
    ]);
  });

  describe('hidden content', () => {
    const SECRET = 'Spotkanie o zmroku';

    const createGuildWithSecret = async () => {
      const id = await createGuild();
      const description = `Jawne. [gildia=${id}]${SECRET}[/gildia] [mg]Dla prowadzących[/mg]`;
      await t
        .sendForm('put', `/guilds/${id}`, { ...FIELDS, description }, { cookie: admin })
        .expect(204);

      return id;
    };

    const readAll = async (id: string, cookie = '') => {
      const list = await t.get('/guilds', cookie).expect(200);
      const page = await t.get(`/guilds/${id}`, cookie).expect(200);

      return `${list.text}${page.text}`;
    };

    it('members and staff see the fragment, everybody else gets an empty frame', async () => {
      const id = await createGuildWithSecret();
      const member = await createMember('natsu', id, 'approved');
      const candidate = await createMember('romeo', id, 'pending');
      const stranger = await createMember('lyon', await createGuild({ name: 'Lamia' }), 'approved');

      const memberView = await readAll(id, member.cookie);
      expect(memberView).toContain(SECRET);
      expect(memberView).not.toContain('Dla prowadzących');
      expect(await readAll(id, admin)).toContain('Dla prowadzących');

      for (const cookie of ['', candidate.cookie, stranger.cookie]) {
        expect(await readAll(id, cookie)).not.toContain(SECRET);
        expect((await getGuild(id, cookie)).description).toContainEqual({
          tag: 'gildia',
          type: 'locked',
        });
      }
    });

    it('a banned member reads as much as a guest', async () => {
      const id = await createGuildWithSecret();
      const member = await createMember('natsu', id, 'approved');
      await t.db
        .update(users)
        .set({ banReason: 'Test', bannedAt: new Date() })
        .where(eq(users.id, member.id));

      expect(await readAll(id, member.cookie)).toBe(await readAll(id));
    });

    it('the account shows a guild only after the card is approved', async () => {
      const id = await createGuild();
      const readGuildId = async (cookie: string) =>
        ((await t.get('/auth/me', cookie).expect(200)).body as { user: CurrentUser }).user.guildId;

      expect(await readGuildId((await createMember('natsu', id, 'approved')).cookie)).toBe(id);
      expect(await readGuildId((await createMember('romeo', id, 'pending')).cookie)).toBeNull();
    });
  });
});
