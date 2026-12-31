import request from 'supertest';

import { createTestApp, type TestApp, WEB_ORIGIN } from './support/test-app';

describe('http layer (e2e)', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp({ withRequestLimits: true });
    await t.reset();
  });

  afterAll(() => t.app.close());

  it('reports health', async () => {
    const response = await t.get('/health').expect(200);

    expect(response.body).toEqual({ status: 'ok' });
  });

  it('requires a session by default', async () => {
    const response = await t.get('/characters/mine').expect(401);

    expect(response.body).toMatchObject({ code: 'UNAUTHENTICATED' });
  });

  it.each([undefined, 'https://evil.test', 'null'])(
    'rejects a change requested from origin %s',
    async (origin) => {
      const pending = request(t.app.getHttpServer()).post('/auth/logout');

      const response = await (origin ? pending.set('Origin', origin) : pending);

      expect(response.status).toBe(403);
    },
  );

  it('allows credentials only for the web app', async () => {
    const response = await t.get('/health').set('Origin', 'https://evil.test');

    expect(response.headers).toMatchObject({
      'access-control-allow-credentials': 'true',
      'access-control-allow-origin': WEB_ORIGIN,
    });
  });

  it('answers malformed JSON and unknown paths in the common error format', async () => {
    const malformed = await request(t.app.getHttpServer())
      .post('/auth/login')
      .set('Origin', WEB_ORIGIN)
      .set('Content-Type', 'application/json')
      .send('{')
      .expect(400);
    const missing = await t.get('/missing').expect(404);

    expect(malformed.body).toMatchObject({ code: 'REQUEST_FAILED' });
    expect(missing.body).toMatchObject({ code: 'NOT_FOUND' });
  });

  it('limits sign-in attempts per client and account', async () => {
    const attempt = (identifier: string, ip: string) =>
      t.send('post', '/auth/login', { identifier, password: 'wrong' }).set('X-Forwarded-For', ip);

    for (let i = 0; i < 10; i += 1) {
      await attempt('natsu', '203.0.113.1').expect(401);
    }

    const blocked = await attempt('NATSU', '203.0.113.1').expect(429);
    expect(blocked.body).toMatchObject({ code: 'TOO_MANY_REQUESTS' });
    await attempt('gray', '203.0.113.1').expect(401);
    await attempt('natsu', '203.0.113.2').expect(401);
  });
});
