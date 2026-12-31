import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';

import { and, type Database, eq, gt, lte, ne, sessions } from '@mageguildwars/db';

import type { Env } from '../config/env.schema';
import { type DbExecutor, DRIZZLE } from '../database/database.module';
import { getSessionCookieName, getSessionCookieOptions, readCookie } from './session-cookie';
import { createToken, hashToken } from './token';

export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
// Extending on every request would turn each read into a database write
export const SESSION_REFRESH_INTERVAL_MS = 60 * 60 * 1000;

@Injectable()
export class SessionsService {
  private readonly isProduction: boolean;

  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    config: ConfigService<Env, true>,
  ) {
    this.isProduction = config.get('NODE_ENV', { infer: true }) === 'production';
  }

  async start(userId: string, response: Response) {
    const token = createToken();

    await this.db.insert(sessions).values({
      expiresAt: this.nextExpiry(),
      tokenHash: hashToken(token),
      userId,
    });
    this.setCookie(response, token);
  }

  /** Finds the session behind the request cookie and extends it when it is due */
  async resume(request: Request, response: Response) {
    const token = this.readToken(request);

    if (!token) {
      return undefined;
    }

    const [session] = await this.db
      .select()
      .from(sessions)
      .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())));

    if (!session) {
      return undefined;
    }

    const expiresAt = this.nextExpiry();

    if (expiresAt.getTime() - session.expiresAt.getTime() > SESSION_REFRESH_INTERVAL_MS) {
      await this.db.update(sessions).set({ expiresAt }).where(eq(sessions.id, session.id));
      this.setCookie(response, token);
    }

    return session;
  }

  async end(request: Request, response: Response) {
    const token = this.readToken(request);

    if (token) {
      await this.db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
    }

    response.clearCookie(
      getSessionCookieName(this.isProduction),
      getSessionCookieOptions(this.isProduction),
    );
  }

  async endAll(userId: string, tx: DbExecutor) {
    await tx.delete(sessions).where(eq(sessions.userId, userId));
  }

  /** Ends every session of the account except the one behind this request */
  async endOthers(request: Request, userId: string, tx: DbExecutor) {
    const currentHash = hashToken(this.readToken(request) ?? '');

    await tx
      .delete(sessions)
      .where(and(eq(sessions.userId, userId), ne(sessions.tokenHash, currentHash)));
  }

  async deleteExpired() {
    await this.db.delete(sessions).where(lte(sessions.expiresAt, new Date()));
  }

  private nextExpiry() {
    return new Date(Date.now() + SESSION_TTL_MS);
  }

  private readToken(request: Request) {
    return readCookie(request.headers.cookie, getSessionCookieName(this.isProduction));
  }

  private setCookie(response: Response, token: string) {
    response.cookie(getSessionCookieName(this.isProduction), token, {
      ...getSessionCookieOptions(this.isProduction),
      maxAge: SESSION_TTL_MS,
    });
  }
}
