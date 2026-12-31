import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import type { Request } from 'express';

import type { ChangeEmailInput, ChangePasswordInput } from '@mageguildwars/contracts';
import type { Database } from '@mageguildwars/db';

import { ApiException } from '../common/api.exception';
import { DRIZZLE } from '../database/database.module';
import { MailService } from '../mail/mail.service';
import { UsersService } from '../users/users.service';
import { EmailTokensService } from './email-tokens.service';
import { hashPassword, verifyPassword } from './password';
import { SessionsService } from './sessions.service';

/** Sign-in details changed by the owner of the account */
@Injectable()
export class AccountService {
  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly emailTokens: EmailTokensService,
    private readonly mail: MailService,
    private readonly sessions: SessionsService,
    private readonly users: UsersService,
  ) {}

  async changePassword(
    userId: string,
    { currentPassword, password }: ChangePasswordInput,
    request: Request,
  ) {
    await this.checkPassword(userId, currentPassword);
    const passwordHash = await hashPassword(password);

    await this.db.transaction(async (tx) => {
      await this.emailTokens.revoke(userId, 'change_email', tx);
      await this.users.setPassword(userId, passwordHash, tx);
      await this.sessions.endOthers(request, userId, tx);
    });
  }

  async changeLogin(userId: string, login: string) {
    await this.getLocalAccount(userId);
    await this.users.changeLogin(userId, login);
  }

  /** The address changes only after a click in the link sent to the new one */
  async requestEmailChange(userId: string, { currentPassword, email }: ChangeEmailInput) {
    const account = await this.checkPassword(userId, currentPassword);

    if (email === account.email) {
      const message = 'To jest obecny adres konta.';
      throw new ApiException(HttpStatus.BAD_REQUEST, 'VALIDATION_FAILED', message, {
        email: message,
      });
    }

    await this.users.assertEmailAvailable(email);

    // The token goes first here and in the cleanup, so that the two cannot deadlock
    const token = await this.db.transaction(async (tx) => {
      const issued = await this.emailTokens.issue(userId, 'change_email', tx);
      await this.users.setPendingEmail(userId, email, tx);

      return issued;
    });

    this.mail.sendEmailChange(email, token);
  }

  async confirmEmailChange(token: string) {
    const oldEmail = await this.db.transaction(async (tx) => {
      const userId = await this.emailTokens.consume(token, 'change_email', tx);
      // That link was sent to the old address
      await this.emailTokens.revoke(userId, 'reset_password', tx);

      return this.users.applyPendingEmail(userId, tx);
    });

    if (oldEmail) {
      this.mail.sendEmailChanged(oldEmail);
    }
  }

  private async checkPassword(userId: string, password: string) {
    const account = await this.getLocalAccount(userId);

    if (!(await verifyPassword(password, account.password))) {
      const message = 'Obecne hasło jest nieprawidłowe.';
      throw new ApiException(HttpStatus.BAD_REQUEST, 'WRONG_PASSWORD', message, {
        currentPassword: message,
      });
    }

    return account;
  }

  private async getLocalAccount(userId: string) {
    const user = await this.users.findById(userId);

    if (user?.authProvider !== 'local' || !user.password) {
      throw new ApiException(
        HttpStatus.FORBIDDEN,
        'FORBIDDEN',
        'Dane logowania tego konta pochodzą z Google i nie można ich zmienić.',
      );
    }

    return { email: user.email, password: user.password };
  }
}
