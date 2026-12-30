import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { UsersService } from '../users/users.service';
import { EmailTokensService } from './email-tokens.service';
import { SessionsService } from './sessions.service';

const UNVERIFIED_ACCOUNT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class CleanupService {
  constructor(
    private readonly emailTokens: EmailTokensService,
    private readonly sessions: SessionsService,
    private readonly users: UsersService,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async run() {
    await this.emailTokens.deleteExpired();
    await this.sessions.deleteExpired();
    await this.users.deleteUnverifiedCreatedBefore(
      new Date(Date.now() - UNVERIFIED_ACCOUNT_TTL_MS),
    );
  }
}
