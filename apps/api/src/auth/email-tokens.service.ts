import { HttpStatus, Inject, Injectable } from '@nestjs/common';

import { and, type Database, emailTokens, eq, gt, lte } from '@mageguildwars/db';

import { ApiException } from '../common/api.exception';
import { type DbExecutor, DRIZZLE } from '../database/database.module';
import { createToken, hashToken } from './token';

const HOUR_MS = 60 * 60 * 1000;

const TTL_MS = { reset_password: HOUR_MS, verify_email: 24 * HOUR_MS };

type TokenType = keyof typeof TTL_MS;

@Injectable()
export class EmailTokensService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  /** Issues a new link token; the previous one of the same type stops working */
  async issue(userId: string, type: TokenType, tx: DbExecutor = this.db): Promise<string> {
    const token = createToken();
    const values = {
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + TTL_MS[type]),
      tokenHash: hashToken(token),
    };

    await tx
      .insert(emailTokens)
      .values({ ...values, type, userId })
      .onConflictDoUpdate({ set: values, target: [emailTokens.userId, emailTokens.type] });

    return token;
  }

  /** Uses up a token and returns its account; run it in the same transaction as the effect of the link */
  async consume(token: string, type: TokenType, tx: DbExecutor): Promise<string> {
    const [row] = await tx
      .delete(emailTokens)
      .where(
        and(
          eq(emailTokens.tokenHash, hashToken(token)),
          eq(emailTokens.type, type),
          gt(emailTokens.expiresAt, new Date()),
        ),
      )
      .returning({ userId: emailTokens.userId });

    if (!row) {
      throw new ApiException(
        HttpStatus.BAD_REQUEST,
        'INVALID_LINK',
        'Link wygasł albo został już użyty. Poproś o nowy.',
      );
    }

    return row.userId;
  }

  async deleteExpired() {
    await this.db.delete(emailTokens).where(lte(emailTokens.expiresAt, new Date()));
  }
}
