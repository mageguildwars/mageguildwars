import { HttpStatus, Inject, Injectable } from '@nestjs/common';

import { and, type Database, eq, isNull, lt, sql, users } from '@mageguildwars/db';

import { ApiException } from '../common/api.exception';
import { type DbExecutor, DRIZZLE } from '../database/database.module';
import { getUniqueViolation } from '../database/unique-violation';

export type User = typeof users.$inferSelect;

type LocalAccount = { email: string; login: string; passwordHash: string };

const TAKEN_ERRORS: Record<string, () => ApiException> = {
  users_email_unique: () => {
    const message = 'Ten adres e-mail jest już zajęty.';
    return new ApiException(HttpStatus.CONFLICT, 'EMAIL_TAKEN', message, { email: message });
  },
  users_login_lower_unique: () => {
    const message = 'Ten login jest już zajęty.';
    return new ApiException(HttpStatus.CONFLICT, 'LOGIN_TAKEN', message, { login: message });
  },
};

@Injectable()
export class UsersService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  async findById(id: string): Promise<User | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(and(eq(users.id, id), isNull(users.deletedAt)));

    return user;
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(and(eq(users.email, email.toLowerCase()), isNull(users.deletedAt)));

    return user;
  }

  /** Logins cannot contain "@", so the identifier is never ambiguous */
  async findByIdentifier(identifier: string): Promise<User | undefined> {
    if (identifier.includes('@')) {
      return this.findByEmail(identifier);
    }

    const [user] = await this.db
      .select()
      .from(users)
      .where(
        and(eq(sql`lower(${users.login})`, sql`lower(${identifier})`), isNull(users.deletedAt)),
      );

    return user;
  }

  async createLocal({ email, login, passwordHash }: LocalAccount, tx: DbExecutor): Promise<string> {
    try {
      const [user] = await tx
        .insert(users)
        .values({ authProvider: 'local', email, login, password: passwordHash })
        .returning({ id: users.id });

      return user!.id;
    } catch (error) {
      throw TAKEN_ERRORS[getUniqueViolation(error) ?? '']?.() ?? error;
    }
  }

  async markEmailVerified(id: string, tx: DbExecutor) {
    await tx.update(users).set({ emailVerifiedAt: new Date() }).where(eq(users.id, id));
  }

  async setPassword(id: string, passwordHash: string, tx: DbExecutor) {
    await tx.update(users).set({ password: passwordHash }).where(eq(users.id, id));
  }

  async setActiveCharacter(id: string, characterId: string, tx: DbExecutor = this.db) {
    await tx.update(users).set({ activeCharacterId: characterId }).where(eq(users.id, id));
  }

  async deleteUnverifiedCreatedBefore(date: Date) {
    await this.db
      .delete(users)
      .where(
        and(
          eq(users.authProvider, 'local'),
          isNull(users.emailVerifiedAt),
          isNull(users.deletedAt),
          lt(users.createdAt, date),
        ),
      );
  }
}
