import { Inject, Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import type { Database } from '@mageguildwars/db';

import { DRIZZLE } from '../database/database.module';
import { UsersService } from '../users/users.service';
import { EmailTokensService } from './email-tokens.service';
import { SessionsService } from './sessions.service';

const UNVERIFIED_ACCOUNT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class CleanupService {
  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly emailTokens: EmailTokensService,
    private readonly sessions: SessionsService,
    private readonly users: UsersService,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async run() {
    await this.db.transaction(async (tx) => {
      await this.users.clearPendingEmails(await this.emailTokens.deleteExpired(tx), tx);
    });
    await this.sessions.deleteExpired();
    await this.users.deleteUnverifiedCreatedBefore(
      new Date(Date.now() - UNVERIFIED_ACCOUNT_TTL_MS),
    );
  }
}
