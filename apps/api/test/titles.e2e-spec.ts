import type {
  CharacterCard,
  CharacterStatus,
  CharacterSummary,
  StaffRoleKey,
  TitleDetails,
  TitleSummary,
} from '@mageguildwars/contracts';
import { characters, eq } from '@mageguildwars/db';

import { CharactersService } from '../src/characters/characters.service';
import { createTestApp, type TestApp } from './support/test-app';

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';
const FLAME = { description: 'Za obronę portu w Magnolii.', name: 'Płomień Magnolii' };
const S_CLASS = { description: 'Zdany egzamin.', name: 'Mag S-Klasy' };

describe('titles (e2e)', () => {
  let t: TestApp;
  let admin: { characterId: string; cookie: string };

  const createPlayer = async (login: string, status: CharacterStatus = 'approved') => {
    const { cookie } = await t.createAccount(login);
    const response = await t.send('post', '/characters', { firstName: login }, cookie).expect(201);
    const { id } = response.body as CharacterSummary;
    await t.db
      .update(characters)
      .set({ status, submittedAt: new Date() })
      .where(eq(characters.id, id));

    return { cookie, id };
  };

  const createStaff = async (role: StaffRoleKey) => {
    const login = role.replace('_', '-');
    const { cookie, id } = await t.createAccount(login);
    const profile = await t.app
      .get(CharactersService, { strict: false })
      .createStaff(id, { firstName: login, role });

    return { characterId: profile.id, cookie };
  };

  const createTitle = async (input = FLAME) =>
    (
      (await t.send('post', '/titles', input, admin.cookie).expect(201)).body as {
        id: string;
      }
    ).id;

  const give = (id: string, characterId: string, cookie = admin.cookie) =>
    t.send('put', `/titles/${id}/characters/${characterId}`, {}, cookie);

  const takeAway = (id: string, characterId: string, cookie = admin.cookie) =>
    t.send('delete', `/titles/${id}/characters/${characterId}`, {}, cookie);

  const list = async () =>
    (await t.get('/titles', admin.cookie).expect(200)).body as TitleSummary[];

  const details = async (id: string) =>
    (await t.get(`/titles/${id}`, admin.cookie).expect(200)).body as TitleDetails;

  /** As a guest sees them */
  const titlesOnCard = async (characterId: string) =>
    ((await t.get(`/characters/${characterId}/card`).expect(200)).body as CharacterCard).titles;

  beforeAll(async () => {
    t = await createTestApp();
  });

  beforeEach(async () => {
    await t.reset();
    admin = await createStaff('admin');
  });

  afterAll(() => t.app.close());

  it('everybody sees them on the card, from the one given first', async () => {
    const natsu = await createPlayer('Natsu');
    const sClass = await createTitle(S_CLASS);
    const flame = await createTitle();

    await give(flame, natsu.id).expect(204);
    await give(sClass, natsu.id).expect(204);
    await give(flame, natsu.id).expect(204);

    expect(await titlesOnCard(natsu.id)).toEqual([
      { ...FLAME, id: flame },
      { ...S_CLASS, id: sClass },
    ]);
  });

  it('a change, a taken title and a deleted one show on the card', async () => {
    const natsu = await createPlayer('Natsu');
    const flame = await createTitle();
    const sClass = await createTitle(S_CLASS);
    await give(flame, natsu.id).expect(204);
    await give(sClass, natsu.id).expect(204);

    const changed = { description: 'Nowy opis.', name: 'Płomień' };
    await t.send('put', `/titles/${flame}`, changed, admin.cookie).expect(204);
    await takeAway(sClass, natsu.id).expect(204);
    await takeAway(sClass, natsu.id).expect(204);
    expect(await titlesOnCard(natsu.id)).toEqual([{ ...changed, id: flame }]);

    await t.send('delete', `/titles/${flame}`, {}, admin.cookie).expect(204);
    expect(await titlesOnCard(natsu.id)).toEqual([]);
    expect((await list()).map(({ id }) => id)).toEqual([sClass]);
  });

  it('only approved characters of players may have one', async () => {
    const title = await createTitle();
    const draft = await createPlayer('Gray', 'draft');
    const pending = await createPlayer('Erza', 'pending');
    const deleted = await createPlayer('Lisanna');
    await t.send('delete', `/characters/${deleted.id}`, {}, admin.cookie).expect(204);

    for (const id of [draft.id, pending.id, deleted.id, admin.characterId, UNKNOWN_ID]) {
      await give(title, id).expect(404);
    }

    expect(await list()).toEqual([{ ...FLAME, holderCount: 0, id: title }]);
  });

  it('lists holders without deleted characters', async () => {
    const title = await createTitle();
    const natsu = await createPlayer('Natsu');
    const lisanna = await createPlayer('Lisanna');
    await give(title, natsu.id).expect(204);
    await give(title, lisanna.id).expect(204);

    await t.send('delete', `/characters/${lisanna.id}`, {}, admin.cookie).expect(204);

    expect(await list()).toEqual([{ ...FLAME, holderCount: 1, id: title }]);
    expect(await details(title)).toEqual({
      ...FLAME,
      holders: [{ firstName: 'Natsu', id: natsu.id, lastName: null }],
      id: title,
    });
  });

  it('need a description and a name that is unique regardless of letter case', async () => {
    await createTitle();
    const other = await createTitle(S_CLASS);
    const taken = { ...S_CLASS, name: 'PŁOMIEŃ magnolii' };

    const responses = [
      await t.send('post', '/titles', taken, admin.cookie),
      await t.send('put', `/titles/${other}`, taken, admin.cookie),
      await t.send('post', '/titles', { ...FLAME, name: 'A' }, admin.cookie),
      await t.send('post', '/titles', { description: ' ', name: 'Nowy' }, admin.cookie),
    ];

    expect(responses.map(({ status }) => status)).toEqual([409, 409, 400, 400]);
    expect(responses[0]!.body).toMatchObject({
      code: 'NAME_TAKEN',
      fields: { name: expect.any(String) as string },
    });
  });

  it('unknown titles do not exist', async () => {
    const natsu = await createPlayer('Natsu');
    const path = `/titles/${UNKNOWN_ID}`;

    const responses = [
      await t.get(path, admin.cookie),
      await t.send('put', path, FLAME, admin.cookie),
      await t.send('delete', path, {}, admin.cookie),
      await give(UNKNOWN_ID, natsu.id),
    ];

    expect(responses.map(({ status }) => status)).toEqual([404, 404, 404, 404]);
  });

  it('only an Administrator manages them', async () => {
    const title = await createTitle();
    const natsu = await createPlayer('Natsu');
    const moderator = await createStaff('moderator');

    for (const [cookie, status] of [
      ['', 401],
      [natsu.cookie, 403],
      [moderator.cookie, 403],
    ] as const) {
      const responses = [
        await t.get('/titles', cookie),
        await t.get(`/titles/${title}`, cookie),
        await t.send('post', '/titles', S_CLASS, cookie),
        await t.send('put', `/titles/${title}`, S_CLASS, cookie),
        await t.send('delete', `/titles/${title}`, {}, cookie),
        await give(title, natsu.id, cookie),
        await takeAway(title, natsu.id, cookie),
      ];

      expect(responses.map((response) => response.status)).toEqual(responses.map(() => status));
    }
  });
});
