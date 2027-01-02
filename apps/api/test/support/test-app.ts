import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { ThrottlerStorage } from '@nestjs/throttler';
import request from 'supertest';

import type { CharacterSummary } from '@mageguildwars/contracts';
import { type Database, eq, guilds, sql, users } from '@mageguildwars/db';

import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.setup';
import { DRIZZLE } from '../../src/database/database.module';
import { MAIL_TRANSPORT } from '../../src/mail/mail.service';
import { PermissionsService } from '../../src/permissions/permissions.service';

type SentMail = { subject: string; text: string; to: string };

export const WEB_ORIGIN = 'http://web.test';
export const PASSWORD = 'Smocza-Luska-2026';

const unlimited = {
  increment: () =>
    Promise.resolve({ isBlocked: false, timeToBlockExpire: 0, timeToExpire: 0, totalHits: 1 }),
};

export const createTestApp = async ({ withRequestLimits = false } = {}) => {
  const outbox: SentMail[] = [];
  const builder = Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(MAIL_TRANSPORT)
    .useValue({
      sendMail: (mail: SentMail) => {
        outbox.push(mail);
        return Promise.resolve();
      },
    });

  if (!withRequestLimits) {
    builder.overrideProvider(ThrottlerStorage).useValue(unlimited);
  }

  const module = await builder.compile();
  const app = module.createNestApplication<NestExpressApplication>();
  configureApp(app);
  await app.init();

  const db = app.get<Database>(DRIZZLE);
  const server = app.getHttpServer();

  const send = (method: 'delete' | 'post' | 'put', path: string, body: object = {}, cookie = '') =>
    request(server)[method](path).set('Origin', WEB_ORIGIN).set('Cookie', cookie).send(body);

  /** Sends a multipart form; `file` goes into the given field */
  const sendForm = (
    method: 'post' | 'put',
    path: string,
    fields: Record<string, string>,
    { cookie = '', file }: { cookie?: string; file?: { content: Buffer; field: string } } = {},
  ) => {
    const form = request(server)
      [method](path)
      .set('Origin', WEB_ORIGIN)
      .set('Cookie', cookie)
      .field(fields);

    // The name lies about the type on purpose: only the content counts
    return file ? form.attach(file.field, file.content, 'crest.gif') : form;
  };

  const get = (path: string, cookie = '') => request(server).get(path).set('Cookie', cookie);

  const getToken = (to: string) => {
    const mail = outbox.findLast((sent) => sent.to === to);
    const token = /token=([\w-]+)/.exec(mail?.text ?? '')?.[1];

    if (!token) {
      throw new Error(`No link was sent to ${to}`);
    }

    return token;
  };

  const register = async (login: string) => {
    const email = `${login}@example.test`.toLowerCase();
    await send('post', '/auth/register', { email, login, password: PASSWORD }).expect(204);
    return email;
  };

  const signIn = async (identifier: string, password = PASSWORD) => {
    const response = await send('post', '/auth/login', { identifier, password }).expect(204);
    return response.headers['set-cookie']![0]!.split(';')[0]!;
  };

  /** Goes through the whole registration and returns the session cookie */
  const createAccount = async (login: string) => {
    const email = await register(login);
    await send('post', '/auth/verify-email', { token: getToken(email) }).expect(204);
    const [user] = await db.select().from(users).where(eq(users.email, email));

    return { cookie: await signIn(login), email, id: user!.id };
  };

  /** Every character needs a guild; the first one is taken, or added when the test has none */
  const postCharacter = async (firstName: string, cookie: string): Promise<request.Response> => {
    const [existing] = await db.select({ id: guilds.id }).from(guilds).limit(1);
    const [guild] = existing
      ? [existing]
      : await db
          .insert(guilds)
          .values({
            crest: 'https://a.test/crest.png',
            description: 'Opis',
            name: 'Gildia testowa',
          })
          .returning({ id: guilds.id });

    return send('post', '/characters', { firstName, guildId: guild!.id }, cookie);
  };

  const createCharacter = async (firstName: string, cookie: string) => {
    const response = await postCharacter(firstName, cookie);

    if (response.status !== 201) {
      throw new Error(`The character was not created: ${response.text}`);
    }

    return response.body as CharacterSummary;
  };

  const reset = async () => {
    outbox.length = 0;
    await db.execute(
      sql`truncate table users, guilds, titles, roles, permissions restart identity cascade`,
    );
    await app.get(PermissionsService, { strict: false }).syncMatrix();
  };

  return {
    app,
    createAccount,
    createCharacter,
    db,
    get,
    getToken,
    outbox,
    postCharacter,
    register,
    reset,
    send,
    sendForm,
    signIn,
  };
};

export type TestApp = Awaited<ReturnType<typeof createTestApp>>;
