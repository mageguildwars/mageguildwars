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

/** Sign-in details of an existing account, changed by its owner or by moderation */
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

  async requestEmailChange(userId: string, { currentPassword, email }: ChangeEmailInput) {
    await this.checkPassword(userId, currentPassword);
    await this.startEmailChange(userId, email);
  }

  /** The address changes only after a click in the link sent to the new one */
  async startEmailChange(userId: string, email: string) {
    const account = await this.getLocalAccount(userId);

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

  async sendPasswordReset(userId: string) {
    const { email, emailVerifiedAt } = await this.getLocalAccount(userId);

    if (!email || !emailVerifiedAt) {
      throw new ApiException(
        HttpStatus.CONFLICT,
        'EMAIL_NOT_VERIFIED',
        'Adres e-mail tego konta nie jest potwierdzony.',
      );
    }

    this.mail.sendPasswordReset(email, await this.emailTokens.issue(userId, 'reset_password'));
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

    return { ...user, password: user.password };
  }
}
