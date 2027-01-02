import { mkdir, readdir, rm } from 'node:fs/promises';

import {
  type CharacterCard,
  type CharacterName,
  type CharacterSource,
  type CharacterStatus,
  type CharacterSummary,
  type PendingCard,
  REQUIRED_CARD_FIELDS,
  type StaffRoleKey,
} from '@mageguildwars/contracts';
import { characters, eq, guilds, pdTransactions } from '@mageguildwars/db';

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

  const createGuild = async (name: string) => {
    const [guild] = await t.db
      .insert(guilds)
      .values({ crest: LINK, description: 'Opis', name })
      .returning();

    return guild!.id;
  };

  const createPlayer = async (login: string, status: CharacterStatus = 'draft', name = login) => {
    const account = await t.createAccount(login);
    const { id } = await t.createCharacter(name, account.cookie);
    await setCard(id, { status, submittedAt: new Date() });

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
    guildId = await createGuild('Fairy Tail');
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

  it('a player gives the name and the guild when creating the character', async () => {
    const { cookie } = await t.createAccount('Natsu');
    const fields = { firstName: 'Natsu', guildId, lastName: 'Dragneel' };
    const wrong = { guildId: [undefined, '', UNKNOWN_ID], lastName: ['D<b>'] };

    for (const [field, values] of Object.entries(wrong)) {
      for (const value of values) {
        const response = await t
          .send('post', '/characters', { ...fields, [field]: value }, cookie)
          .expect(400);
        expect(response.body).toMatchObject(fieldError(field));
      }
    }

    const response = await t.send('post', '/characters', fields, cookie).expect(201);

    const { id } = response.body as CharacterSummary;
    expect(await getSource(id, cookie)).toMatchObject({ ...fields, guildTitle: null });
    await t
      .send('post', '/characters', { firstName: 'Happy', guildId, lastName: null }, cookie)
      .expect(201);
  });

  it('only the staff changes the name, the guild and the rank in it, not even the owner of a draft', async () => {
    const moderator = await createStaff('Erza', 'moderator');
    const { cookie, id } = await createPlayer('Natsu');
    const fields = {
      firstName: 'Salamander',
      guildId: await createGuild('Blue Pegasus'),
      guildTitle: 'Mag',
      lastName: 'Dragneel',
    };

    for (const status of ['draft', 'rejected'] as const) {
      await setCard(id, { rejectionReason: 'Popraw historię', status });

      for (const [field, value] of Object.entries(fields)) {
        await save(id, { [field]: value, origin: 'Magnolia' }, cookie).expect(403);
      }
    }

    expect(await getSource(id, cookie)).toMatchObject({
      firstName: 'Natsu',
      guildId,
      origin: null,
    });

    await setCard(id, { status: 'pending' });
    await save(id, fields, moderator.cookie).expect(204);
    expect(await getSource(id, moderator.cookie)).toMatchObject(fields);
  });

  it('an old draft without a guild chooses it once', async () => {
    const { cookie, id } = await createPlayer('Natsu');
    await setCard(id, { guildId: null });
    expect((await getSource(id, cookie)).editableFields).toContain('guildId');

    await save(id, { guildId }, cookie).expect(204);
    expect((await getSource(id, cookie)).editableFields).not.toContain('guildId');

    await save(id, { guildId, origin: 'Magnolia' }, cookie).expect(204);
    await save(id, { guildId: await createGuild('Blue Pegasus') }, cookie).expect(403);
    await save(id, { guildId: '' }, cookie).expect(403);
    expect(await getSource(id, cookie)).toMatchObject({ guildId, origin: 'Magnolia' });
  });

  it('a name has to stay unique', async () => {
    const { cookie } = await createStaff('Erza', 'moderator');
    await createPlayer('Gray');
    const { id } = await createPlayer('Natsu', 'approved');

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

    await setCard(id, { status: 'pending', submittedAt: new Date() });
    const pending = await t.get(`/characters/${id}/source`, cookie).expect(403);
    expect((pending.body as { message: string }).message).toContain('czeka na zatwierdzenie');
    await save(id, { signature: 'Nowa' }, cookie, avatarFile()).expect(403);
    expect(await readdir(UPLOADS_DIR)).toEqual([]);
  });

  it('other players and inactive characters cannot open a card', async () => {
    const natsu = await createPlayer('Natsu', 'approved');
    const gray = await createPlayer('Gray');
    const second = await t.createCharacter('Happy', natsu.cookie);

    await t.get(`/characters/${natsu.id}/source`, gray.cookie).expect(404);
    await save(natsu.id, { signature: 'Gray' }, gray.cookie).expect(404);
    await t.get(`/characters/${natsu.id}/source`).expect(401);
    await t.get(`/characters/${second.id}/source`, natsu.cookie).expect(404);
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

  describe('reading', () => {
    it('everybody reads an approved card, without its hidden fragments', async () => {
      const natsu = await createPlayer('Natsu', 'approved');
      const gray = await createPlayer('Gray', 'approved');
      const moderator = await createStaff('Erza', 'moderator');
      const backstory = `[b]Syn smoka[/b] [hide]Moje[/hide] [dla=${gray.id}]Dla Graya[/dla]`;
      await setCard(natsu.id, { avatar: LINK, backstory, guildId, signature: '[mg]Plan[/mg]' });

      const guest = await t.get(`/characters/${natsu.id}/card`).expect(200);
      expect(guest.body).toMatchObject({
        avatar: LINK,
        canEdit: false,
        firstName: 'Natsu',
        guildId,
        review: null,
        status: 'approved',
      });
      expect(guest.text).toContain('Syn smoka');
      expect(guest.text).not.toMatch(/Moje|Dla Graya|Plan/);
      expect(guest.text).not.toContain(gray.id);
      expect(guest.text).not.toContain(natsu.accountId);

      const addressee = await t.get(`/characters/${natsu.id}/card`, gray.cookie).expect(200);
      expect(addressee.text).toContain('Dla Graya');
      expect(addressee.text).not.toMatch(/Moje|Plan/);

      for (const cookie of [natsu.cookie, moderator.cookie]) {
        const full = await t.get(`/characters/${natsu.id}/card`, cookie).expect(200);
        expect(full.text).toMatch(/Moje.*Dla Graya.*Plan/);
        expect(full.body).toMatchObject({ canEdit: true });
      }
    });

    it('other cards stay unknown to those who may not read them', async () => {
      const natsu = await createPlayer('Natsu');
      const gray = await createPlayer('Gray', 'approved');
      const master = await createStaff('Selene', 'game_master');
      const moderator = await createStaff('Erza', 'moderator');
      const getCard = (cookie = '', id = natsu.id) => t.get(`/characters/${id}/card`, cookie);

      await getCard(natsu.cookie).expect(200);
      const hidden = await getCard(moderator.cookie).expect(404);
      expect(hidden.body).toMatchObject({ code: 'NOT_FOUND' });

      for (const status of ['pending', 'rejected', 'story_approved', 'final_pending'] as const) {
        await setCard(natsu.id, {
          rejectionReason: 'Za krótka',
          status,
          submittedAt: new Date(),
        });
        await getCard(natsu.cookie).expect(200);
        await getCard(moderator.cookie).expect(200);
        await getCard(master.cookie).expect(404);
        await getCard(gray.cookie).expect(404);
        await getCard().expect(404);
      }

      await getCard(master.cookie, master.id).expect(404);
      await getCard('', UNKNOWN_ID).expect(404);
      await setCard(gray.id, { deletedAt: new Date() });
      await getCard('', gray.id).expect(404);
    });
  });

  describe('reviews', () => {
    const REASON = 'Historia jest za krótka.';

    const fillCard = (id: string) =>
      setCard(id, {
        appearance: 'Różowe włosy',
        avatar: LINK,
        backstory: 'Syn smoka',
        birthDate: 'X767',
        guildId,
        origin: 'Magnolia',
        personality: 'Zapalczywy',
      });

    const createCandidate = async (login: string) => {
      const player = await createPlayer(login);
      await fillCard(player.id);

      return player;
    };

    const submit = (id: string, cookie: string) =>
      t.send('put', `/characters/${id}/submission`, {}, cookie);

    const withdraw = (id: string, cookie: string) =>
      t.send('delete', `/characters/${id}/submission`, {}, cookie);

    const approve = (id: string, submittedAt: string, cookie: string) =>
      t.send('put', `/characters/${id}/approval`, { submittedAt }, cookie);

    const approveStory = (
      id: string,
      submittedAt: string,
      cookie: string,
      startingPd: unknown = 40,
    ) => t.send('put', `/characters/${id}/story-approval`, { startingPd, submittedAt }, cookie);

    const reject = (id: string, submittedAt: string, cookie: string, reason = REASON) =>
      t.send('put', `/characters/${id}/rejection`, { reason, submittedAt }, cookie);

    const getCard = async (id: string, cookie = '') =>
      (await t.get(`/characters/${id}/card`, cookie).expect(200)).body as CharacterCard;

    const listPd = (id: string) =>
      t.db.select().from(pdTransactions).where(eq(pdTransactions.characterId, id));

    const getQueue = async (cookie: string) =>
      (await t.get('/characters/pending', cookie).expect(200)).body as PendingCard[];

    it('only a complete card can be submitted, and only by its character', async () => {
      const natsu = await createPlayer('Natsu');
      const gray = await createPlayer('Gray');

      const incomplete = await submit(natsu.id, natsu.cookie).expect(400);
      expect(Object.keys((incomplete.body as { fields: object }).fields).sort()).toEqual(
        REQUIRED_CARD_FIELDS.filter((field) => field !== 'firstName' && field !== 'guildId').sort(),
      );

      await fillCard(natsu.id);
      await submit(natsu.id, gray.cookie).expect(404);
      await submit(natsu.id, '').expect(401);
      await submit(natsu.id, natsu.cookie).expect(204);
      await submit(natsu.id, natsu.cookie).expect(409);

      const master = await createStaff('Selene', 'game_master');
      await submit(master.id, master.cookie).expect(404);
    });

    it('goes through both stages, with a rejection and a correction in each', async () => {
      const { cookie, id } = await createCandidate('Natsu');
      const moderator = await createStaff('Erza', 'moderator');
      await submit(id, cookie).expect(204);
      const first = (await getCard(id, moderator.cookie)).review!;
      expect(first).toMatchObject({ canDecide: true, stage: 'story' });
      expect((await getCard(id, cookie)).review).toBeNull();

      const withoutReason = await reject(id, first.submittedAt, moderator.cookie, ' ').expect(400);
      expect(withoutReason.body).toMatchObject(fieldError('reason'));
      await reject(id, first.submittedAt, moderator.cookie).expect(204);
      expect(await getSource(id, cookie)).toMatchObject({
        rejectionReason: REASON,
        status: 'rejected',
      });

      await save(id, { backstory: 'Syn smoka Igneela' }, cookie).expect(204);
      await submit(id, cookie).expect(204);
      const corrected = await getCard(id, moderator.cookie);
      expect(corrected.rejectionReason).toBe(REASON);

      await approveStory(id, corrected.review!.submittedAt, moderator.cookie).expect(204);
      const accepted = { pd: { available: 40, total: 40 }, review: null, status: 'story_approved' };
      expect(await getCard(id, cookie)).toMatchObject({ ...accepted, rejectionReason: null });
      await save(id, { lastName: 'Dragneel' }, cookie).expect(403);
      await save(id, { signature: 'Pali się!' }, cookie).expect(204);

      // The character is not in the game yet
      await t.get(`/characters/${id}/card`).expect(404);
      const guild = await t.get(`/guilds/${guildId}`).expect(200);
      expect(guild.body).toMatchObject({ members: [] });
      expect(await search('natsu', moderator.cookie)).toEqual([]);

      await submit(id, cookie).expect(204);
      await save(id, { signature: 'Nowa' }, cookie).expect(403);
      const final = (await getCard(id, moderator.cookie)).review!;
      expect(final.stage).toBe('final');
      await reject(id, final.submittedAt, moderator.cookie, 'Za silny.').expect(204);
      expect(await getCard(id, cookie)).toMatchObject({
        ...accepted,
        rejectionReason: 'Za silny.',
      });

      await submit(id, cookie).expect(204);
      await withdraw(id, cookie).expect(204);
      expect(await getCard(id, cookie)).toMatchObject(accepted);

      await submit(id, cookie).expect(204);
      const last = (await getCard(id, moderator.cookie)).review!;
      await approve(id, last.submittedAt, moderator.cookie).expect(204);
      const approved = await getCard(id);
      expect(approved).toMatchObject({
        pd: null,
        rejectionReason: null,
        review: null,
        status: 'approved',
      });
      const [row] = await t.db.select().from(characters).where(eq(characters.id, id));
      expect(row).toMatchObject({
        reviewedAt: expect.any(Date) as Date,
        reviewedBy: moderator.accountId,
      });
      expect(await listPd(id)).toEqual([
        expect.objectContaining({
          actorCharacterId: moderator.id,
          actorUserId: moderator.accountId,
          amount: 40,
          type: 'starting',
        }),
      ]);
      await submit(id, cookie).expect(409);
      await withdraw(id, cookie).expect(409);
    });

    it('an approval does not reach the other stage', async () => {
      const { cookie, id } = await createCandidate('Natsu');
      const moderator = await createStaff('Erza', 'moderator');

      await submit(id, cookie).expect(204);
      const story = (await getCard(id, moderator.cookie)).review!;
      const early = await approve(id, story.submittedAt, moderator.cookie).expect(409);
      expect(early.body).toMatchObject({ code: 'CARD_CHANGED' });
      const withoutPd = await approveStory(id, story.submittedAt, moderator.cookie, '').expect(400);
      expect(withoutPd.body).toMatchObject(fieldError('startingPd'));
      await approveStory(id, story.submittedAt, moderator.cookie, 0).expect(204);

      await submit(id, cookie).expect(204);
      const final = (await getCard(id, moderator.cookie)).review!;
      await approveStory(id, final.submittedAt, moderator.cookie).expect(409);
      expect(await listPd(id)).toEqual([expect.objectContaining({ amount: 0 })]);
    });

    it('starting PD are given once, also by two decisions at the same time', async () => {
      const { cookie, id } = await createCandidate('Natsu');
      const moderator = await createStaff('Erza', 'moderator');
      await submit(id, cookie).expect(204);
      const { submittedAt } = (await getCard(id, moderator.cookie)).review!;

      const both = await Promise.all([
        approveStory(id, submittedAt, moderator.cookie, 10),
        approveStory(id, submittedAt, moderator.cookie, 10),
      ]);

      expect(both.map(({ status }) => status).sort()).toEqual([204, 409]);
      expect(await listPd(id)).toHaveLength(1);
      expect((await getCard(id, cookie)).pd).toEqual({ available: 10, total: 10 });
    });

    it('PD show only to the owner and the staff', async () => {
      const natsu = await createPlayer('Natsu', 'approved');
      const gray = await createPlayer('Gray', 'approved');
      const master = await createStaff('Selene', 'game_master');
      await setCard(natsu.id, { pdAvailable: 5, pdTotal: 20 });

      for (const cookie of [natsu.cookie, master.cookie]) {
        expect((await getCard(natsu.id, cookie)).pd).toEqual({ available: 5, total: 20 });
      }

      for (const cookie of [gray.cookie, '']) {
        expect((await getCard(natsu.id, cookie)).pd).toBeNull();
      }
    });

    it('a decision does not reach a card that changed in the meantime', async () => {
      const { cookie, id } = await createCandidate('Natsu');
      const gray = await createPlayer('Gray');
      const moderator = await createStaff('Erza', 'moderator');
      await submit(id, cookie).expect(204);
      const read = (await getCard(id, moderator.cookie)).review!;

      await withdraw(id, gray.cookie).expect(404);
      await withdraw(id, cookie).expect(204);
      const withdrawn = await approveStory(id, read.submittedAt, moderator.cookie).expect(409);
      expect(withdrawn.body).toMatchObject({ code: 'CARD_CHANGED' });

      await submit(id, cookie).expect(204);
      await approveStory(id, read.submittedAt, moderator.cookie).expect(409);
      await reject(id, read.submittedAt, moderator.cookie).expect(409);

      const { submittedAt } = (await getCard(id, moderator.cookie)).review!;
      const both = await Promise.all([
        approveStory(id, submittedAt, moderator.cookie),
        reject(id, submittedAt, moderator.cookie),
      ]);
      expect(both.map(({ status }) => status).sort()).toEqual([204, 409]);
    });

    it('only an Administrator decides on a card from the own account', async () => {
      const { id } = await createCandidate('Natsu');
      const moderator = await createStaff('Erza', 'moderator');
      const admin = await createStaff('Mavis', 'admin');
      const submittedAt = new Date();
      const stages = [
        { decide: approveStory, status: 'pending' },
        { decide: approve, status: 'final_pending' },
      ] as const;

      for (const { decide, status } of stages) {
        await setCard(id, { status, submittedAt, userId: moderator.accountId });
        expect((await getQueue(moderator.cookie))[0]!.canDecide).toBe(false);
        await decide(id, submittedAt.toISOString(), moderator.cookie).expect(403);
        await reject(id, submittedAt.toISOString(), moderator.cookie).expect(403);

        await setCard(id, { userId: admin.accountId });
        await decide(id, submittedAt.toISOString(), admin.cookie).expect(204);
      }
    });

    it('the queue starts with the oldest card and tells no logins', async () => {
      const natsu = await createCandidate('natsu-login');
      const gray = await createCandidate('gray-login');
      await createCandidate('erza-login');
      await setCard(natsu.id, { firstName: 'Natsu' });
      await setCard(gray.id, { firstName: 'Gray' });
      await submit(gray.id, gray.cookie).expect(204);
      await submit(natsu.id, natsu.cookie).expect(204);
      await setCard(natsu.id, { status: 'final_pending' });
      const moderator = await createStaff('Mirajane', 'moderator');
      const master = await createStaff('Selene', 'game_master');

      const response = await t.get('/characters/pending', moderator.cookie).expect(200);
      expect(
        (response.body as PendingCard[]).map(({ firstName, stage }) => [firstName, stage]),
      ).toEqual([
        ['Gray', 'story'],
        ['Natsu', 'final'],
      ]);
      expect(response.text).not.toContain('login');

      for (const { cookie } of [natsu, master]) {
        await t.get('/characters/pending', cookie).expect(403);
        await approveStory(gray.id, new Date().toISOString(), cookie).expect(403);
        await approve(gray.id, new Date().toISOString(), cookie).expect(403);
        await reject(gray.id, new Date().toISOString(), cookie).expect(403);
      }

      await t.get('/characters/pending').expect(401);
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

      expect(names.body).toEqual([
        { firstName: 'Natsu', id, isDeleted: false, lastName: null, role: 'player' },
      ]);
      await t.get('/characters/names?ids=natsu', cookie).expect(400);
    });
  });
});
