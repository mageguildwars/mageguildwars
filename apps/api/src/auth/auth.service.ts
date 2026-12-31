import { HttpStatus, Inject, Injectable } from '@nestjs/common';

import type { RegisterInput, ResetPasswordInput, SignInInput } from '@mageguildwars/contracts';
import type { Database } from '@mageguildwars/db';

import { ApiException } from '../common/api.exception';
import { DRIZZLE } from '../database/database.module';
import { MailService } from '../mail/mail.service';
import { UsersService } from '../users/users.service';
import { EmailTokensService } from './email-tokens.service';
import { hashPassword, verifyPassword } from './password';
import { SessionsService } from './sessions.service';
import { createToken } from './token';

@Injectable()
export class AuthService {
  // Verified for unknown accounts, so that response time does not reveal which logins exist
  private readonly decoyHash = hashPassword(createToken());

  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly emailTokens: EmailTokensService,
    private readonly mail: MailService,
    private readonly sessions: SessionsService,
    private readonly users: UsersService,
  ) {}

  async register({ email, login, password }: RegisterInput) {
    const passwordHash = await hashPassword(password);
    const token = await this.db.transaction(async (tx) => {
      const userId = await this.users.createLocal({ email, login, passwordHash }, tx);

      return this.emailTokens.issue(userId, 'verify_email', tx);
    });

    this.mail.sendVerification(email, token);
  }

  async resendVerification(email: string) {
    const user = await this.users.findByEmail(email);

    if (user?.authProvider === 'local' && !user.emailVerifiedAt) {
      this.mail.sendVerification(email, await this.emailTokens.issue(user.id, 'verify_email'));
    }
  }

  async verifyEmail(token: string) {
    await this.db.transaction(async (tx) => {
      const userId = await this.emailTokens.consume(token, 'verify_email', tx);
      await this.users.markEmailVerified(userId, tx);
    });
  }

  /** Checks the credentials and returns the account id */
  async authenticate({ identifier, password }: SignInInput): Promise<string> {
    const user = await this.users.findByIdentifier(identifier);
    const isValid = await verifyPassword(password, user?.password ?? (await this.decoyHash));

    if (!user?.password || !isValid) {
      throw new ApiException(
        HttpStatus.UNAUTHORIZED,
        'INVALID_CREDENTIALS',
        'Nieprawidłowy login lub hasło.',
      );
    }

    if (!user.emailVerifiedAt) {
      throw new ApiException(
        HttpStatus.FORBIDDEN,
        'EMAIL_NOT_VERIFIED',
        'Najpierw potwierdź adres e-mail linkiem z wiadomości.',
      );
    }

    return user.id;
  }

  async requestPasswordReset(email: string) {
    const user = await this.users.findByEmail(email);

    if (user?.authProvider === 'local' && user.emailVerifiedAt) {
      this.mail.sendPasswordReset(email, await this.emailTokens.issue(user.id, 'reset_password'));
    }
  }

  async resetPassword({ password, token }: ResetPasswordInput) {
    const passwordHash = await hashPassword(password);

    await this.db.transaction(async (tx) => {
      const userId = await this.emailTokens.consume(token, 'reset_password', tx);
      await this.emailTokens.revoke(userId, 'change_email', tx);
      await this.users.setPassword(userId, passwordHash, tx);
      await this.sessions.endAll(userId, tx);
    });
  }
}
