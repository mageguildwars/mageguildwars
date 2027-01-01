import { HttpStatus, Inject, Injectable } from '@nestjs/common';

import { ACCOUNTS_PAGE_SIZE } from '@mageguildwars/contracts';
import {
  and,
  asc,
  type Database,
  desc,
  eq,
  ilike,
  inArray,
  isNull,
  lt,
  notInArray,
  or,
  sql,
  users,
} from '@mageguildwars/db';

import { ApiException } from '../common/api.exception';
import { type DbExecutor, DRIZZLE } from '../database/database.module';
import { toContainsPattern } from '../database/like-pattern';
import { getUniqueViolation } from '../database/unique-violation';

export type User = typeof users.$inferSelect;

type LocalAccount = { email: string; login: string; passwordHash: string };

type GoogleAccount = { email: string; googleId: string };

type AccountFilter = {
  excludedIds: string[];
  /** Accounts matched by something this table does not hold, e.g. a character name */
  matchingIds: string[];
  page: number;
  search: string;
};

const EMAIL_CONSTRAINT = 'users_email_unique';

const createEmailTakenError = () => {
  const message = 'Ten adres e-mail jest już zajęty.';
  return new ApiException(HttpStatus.CONFLICT, 'EMAIL_TAKEN', message, { email: message });
};

const TAKEN_ERRORS: Record<string, () => ApiException> = {
  [EMAIL_CONSTRAINT]: createEmailTakenError,
  users_login_lower_unique: () => {
    const message = 'Ten login jest już zajęty.';
    return new ApiException(HttpStatus.CONFLICT, 'LOGIN_TAKEN', message, { login: message });
  },
};

const toTakenError = (error: unknown) => TAKEN_ERRORS[getUniqueViolation(error) ?? '']?.() ?? error;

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

  async findByGoogleId(googleId: string): Promise<User | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(and(eq(users.googleId, googleId), isNull(users.deletedAt)));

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

  /** One page of existing accounts, the newest first */
  async list({ excludedIds, matchingIds, page, search }: AccountFilter) {
    const pattern = toContainsPattern(search);
    const filter = and(
      isNull(users.deletedAt),
      notInArray(users.id, excludedIds),
      search
        ? or(
            ilike(users.login, pattern),
            ilike(users.email, pattern),
            inArray(users.id, matchingIds),
          )
        : undefined,
    );

    const [rows, total] = await Promise.all([
      this.db
        .select()
        .from(users)
        .where(filter)
        .orderBy(desc(users.createdAt), asc(users.id))
        .limit(ACCOUNTS_PAGE_SIZE)
        .offset((page - 1) * ACCOUNTS_PAGE_SIZE),
      this.db.$count(users, filter),
    ]);

    return { total, users: rows };
  }

  async createLocal({ email, login, passwordHash }: LocalAccount, tx: DbExecutor): Promise<string> {
    try {
      const [user] = await tx
        .insert(users)
        .values({ authProvider: 'local', email, login, password: passwordHash })
        .returning({ id: users.id });

      return user!.id;
    } catch (error) {
      throw toTakenError(error);
    }
  }

  /** Google has already confirmed the address, so the account is ready to use */
  async createGoogle({ email, googleId }: GoogleAccount): Promise<string> {
    try {
      const [user] = await this.db
        .insert(users)
        .values({ authProvider: 'google', email, emailVerifiedAt: new Date(), googleId })
        .returning({ id: users.id });

      return user!.id;
    } catch (error) {
      throw toTakenError(error);
    }
  }

  /** Keeps the old address when another account already has the new one */
  async syncGoogleEmail(id: string, email: string) {
    try {
      await this.db
        .update(users)
        .set({ email, emailVerifiedAt: new Date() })
        .where(eq(users.id, id));
    } catch (error) {
      if (getUniqueViolation(error) !== EMAIL_CONSTRAINT) {
        throw error;
      }
    }
  }

  async changeLogin(id: string, login: string) {
    try {
      await this.db.update(users).set({ login }).where(eq(users.id, id));
    } catch (error) {
      throw toTakenError(error);
    }
  }

  async assertEmailAvailable(email: string) {
    if (await this.findByEmail(email)) {
      throw createEmailTakenError();
    }
  }

  async setPendingEmail(id: string, pendingEmail: string, tx: DbExecutor) {
    await tx.update(users).set({ pendingEmail }).where(eq(users.id, id));
  }

  async clearPendingEmails(ids: string[], tx: DbExecutor) {
    await tx.update(users).set({ pendingEmail: null }).where(inArray(users.id, ids));
  }

  /** Replaces the address with the pending one and returns the old one if it was ever confirmed */
  async applyPendingEmail(id: string, tx: DbExecutor): Promise<string | null> {
    const [user] = await tx
      .select({
        email: users.email,
        emailVerifiedAt: users.emailVerifiedAt,
        pendingEmail: users.pendingEmail,
      })
      .from(users)
      .where(eq(users.id, id));

    if (!user?.pendingEmail) {
      throw new Error('An e-mail change link exists without a pending address');
    }

    try {
      await tx
        .update(users)
        .set({ email: user.pendingEmail, emailVerifiedAt: new Date(), pendingEmail: null })
        .where(eq(users.id, id));
    } catch (error) {
      throw toTakenError(error);
    }

    return user.emailVerifiedAt && user.email;
  }

  async markEmailVerified(id: string, tx: DbExecutor) {
    await tx.update(users).set({ emailVerifiedAt: new Date() }).where(eq(users.id, id));
  }

  /** Also drops a pending address: whoever requested it may have been using the old password */
  async setPassword(id: string, passwordHash: string, tx: DbExecutor) {
    await tx
      .update(users)
      .set({ password: passwordHash, pendingEmail: null })
      .where(eq(users.id, id));
  }

  /** Makes changes of one account's characters wait for each other; use only inside a transaction */
  async lockActiveCharacterId(id: string, tx: DbExecutor): Promise<null | string> {
    const [user] = await tx
      .select({ activeCharacterId: users.activeCharacterId })
      .from(users)
      .where(eq(users.id, id))
      // `update` would also hold back every row that points at the account
      .for('no key update');

    return user?.activeCharacterId ?? null;
  }

  async setActiveCharacter(id: string, characterId: null | string, tx: DbExecutor) {
    await tx.update(users).set({ activeCharacterId: characterId }).where(eq(users.id, id));
  }

  /** Banning again replaces the reason */
  async ban(id: string, { bannedBy, reason }: { bannedBy: string; reason: string }) {
    await this.db
      .update(users)
      .set({ bannedAt: new Date(), bannedBy, banReason: reason })
      .where(eq(users.id, id));
  }

  async liftBan(id: string) {
    await this.db
      .update(users)
      .set({ bannedAt: null, bannedBy: null, banReason: null })
      .where(eq(users.id, id));
  }

  /** Characters and posts stay, so the row stays too, without anything that identifies the person */
  async anonymize(id: string, tx: DbExecutor) {
    await tx
      .update(users)
      .set({
        deletedAt: new Date(),
        email: null,
        googleId: null,
        login: null,
        password: null,
        pendingEmail: null,
      })
      .where(eq(users.id, id));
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
