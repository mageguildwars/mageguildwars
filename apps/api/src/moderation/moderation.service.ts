import { HttpStatus, Inject, Injectable } from '@nestjs/common';

import {
  type AccountDetails,
  type AccountList,
  type AccountListQuery,
  type CharacterSummary,
  type CreateStaffProfileInput,
  type CurrentUser,
  type PermissionKey,
  ROLE_KEYS,
  type RoleKey,
  type StaffRoleKey,
} from '@mageguildwars/contracts';
import type { Database } from '@mageguildwars/db';

import { AccountService } from '../auth/account.service';
import { EmailTokensService } from '../auth/email-tokens.service';
import { SessionsService } from '../auth/sessions.service';
import { CharactersService } from '../characters/characters.service';
import { ApiException } from '../common/api.exception';
import { DRIZZLE } from '../database/database.module';
import { MailService } from '../mail/mail.service';
import { canManageAccount, getAccountRank } from '../permissions/account-rank';
import { PermissionsService } from '../permissions/permissions.service';
import { UsersService } from '../users/users.service';

const getActorRole = ({ activeCharacter }: CurrentUser): RoleKey =>
  activeCharacter?.role ?? 'player';

const rankOf = (characters: CharacterSummary[]) => getAccountRank(characters.map((c) => c.role));

/** What staff may do to other people's accounts; endpoints check the permission, this checks the hierarchy */
@Injectable()
export class ModerationService {
  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly account: AccountService,
    private readonly characters: CharactersService,
    private readonly emailTokens: EmailTokensService,
    private readonly mail: MailService,
    private readonly permissions: PermissionsService,
    private readonly sessions: SessionsService,
    private readonly users: UsersService,
  ) {}

  /** Leaves out the accounts the actor may not manage: finding one would reveal its login and address */
  async list(actor: CurrentUser, { page, search }: AccountListQuery): Promise<AccountList> {
    const hiddenRanks = ROLE_KEYS.filter((rank) => !canManageAccount(getActorRole(actor), rank));
    const [excludedIds, matchingIds] = await Promise.all([
      this.characters.findOwnerIdsByRoles(hiddenRanks),
      search ? this.characters.findOwnerIdsByName(search) : [],
    ]);
    const { total, users } = await this.users.list({ excludedIds, matchingIds, page, search });
    const ids = users.map(({ id }) => id);
    const [charactersByOwner, restricted] = await Promise.all([
      this.characters.listByOwners(ids),
      this.permissions.findRestricted(ids),
    ]);

    const accounts = users.map(({ bannedAt, email, emailVerifiedAt, id, login }) => {
      const characters = charactersByOwner.get(id) ?? [];

      return {
        characters,
        email,
        id,
        isBanned: bannedAt !== null,
        isEmailVerified: emailVerifiedAt !== null,
        isRestricted: restricted.has(id),
        login,
        rank: rankOf(characters),
      };
    });

    return { accounts, total };
  }

  async getDetails(actor: CurrentUser, userId: string): Promise<AccountDetails> {
    const user =
      actor.id === userId ? await this.getUser(userId) : await this.getManageable(actor, userId);
    const [characters, restrictions] = await Promise.all([
      this.characters.listOwned(userId),
      this.permissions.getRestrictions(userId),
    ]);

    return {
      authProvider: user.authProvider,
      ban: user.bannedAt && {
        bannedAt: user.bannedAt.toISOString(),
        reason: user.banReason ?? '',
      },
      characters,
      createdAt: user.createdAt.toISOString(),
      email: user.email,
      id: user.id,
      isEmailVerified: user.emailVerifiedAt !== null,
      login: user.login,
      pendingEmail: user.pendingEmail,
      rank: rankOf(characters),
      restrictions,
    };
  }

  async changeLogin(actor: CurrentUser, userId: string, login: string) {
    const { email, emailVerifiedAt } = await this.getManageable(actor, userId);
    await this.account.changeLogin(userId, login);

    if (email && emailVerifiedAt) {
      this.mail.sendLoginChanged(email, login);
    }
  }

  async changeEmail(actor: CurrentUser, userId: string, email: string) {
    await this.getManageable(actor, userId);
    await this.account.startEmailChange(userId, email);
  }

  async sendPasswordReset(actor: CurrentUser, userId: string) {
    await this.getManageable(actor, userId);
    await this.account.sendPasswordReset(userId);
  }

  async ban(actor: CurrentUser, userId: string, reason: string) {
    await this.getManageable(actor, userId);
    await this.users.ban(userId, { bannedBy: actor.id, reason });
  }

  async liftBan(actor: CurrentUser, userId: string) {
    await this.getManageable(actor, userId);
    await this.users.liftBan(userId);
  }

  async restrict(actor: CurrentUser, userId: string, permission: PermissionKey, reason: string) {
    await this.getManageable(actor, userId);
    await this.permissions.restrict(userId, permission, { createdBy: actor.id, reason });
  }

  async liftRestriction(actor: CurrentUser, userId: string, permission: PermissionKey) {
    await this.getManageable(actor, userId);
    await this.permissions.liftRestriction(userId, permission);
  }

  async deleteAccount(actor: CurrentUser, userId: string) {
    await this.getManageable(actor, userId);

    await this.db.transaction(async (tx) => {
      await this.emailTokens.revokeAll(userId, tx);
      await this.sessions.endAll(userId, tx);
      await this.characters.withdrawPending(userId, tx);
      await this.users.anonymize(userId, tx);
    });
  }

  /** Works on the own account too: an Administrator may also run sessions as a Game Master */
  async createStaffProfile(userId: string, input: CreateStaffProfileInput) {
    const { emailVerifiedAt } = await this.getUser(userId);

    // Unconfirmed accounts are removed after a week, which their characters would prevent
    if (!emailVerifiedAt) {
      throw new ApiException(
        HttpStatus.CONFLICT,
        'EMAIL_NOT_VERIFIED',
        'Profil służbowy można założyć dopiero po potwierdzeniu adresu e-mail.',
      );
    }

    return this.characters.createStaff(userId, input);
  }

  async changeStaffRole(
    actor: CurrentUser,
    userId: string,
    characterId: string,
    role: StaffRoleKey,
  ) {
    // Together with the ban on managing the own account this keeps at least one Administrator
    if (characterId === actor.activeCharacter?.id) {
      throw new ApiException(
        HttpStatus.FORBIDDEN,
        'FORBIDDEN',
        'Nie możesz zmienić roli profilu, którego teraz używasz.',
      );
    }

    await this.getUser(userId);
    await this.characters.changeStaffRole(userId, characterId, role);
  }

  private async getUser(userId: string) {
    const user = await this.users.findById(userId);

    if (!user) {
      throw new ApiException(HttpStatus.NOT_FOUND, 'NOT_FOUND', 'Nie znaleziono tego konta.');
    }

    return user;
  }

  /** The account, provided that it belongs to someone else and the hierarchy lets the actor manage it */
  private async getManageable(actor: CurrentUser, userId: string) {
    const user = await this.getUser(userId);

    if (actor.id === userId) {
      throw new ApiException(
        HttpStatus.FORBIDDEN,
        'FORBIDDEN',
        'Własnym kontem zarządzasz w jego ustawieniach.',
      );
    }

    const rank = rankOf(await this.characters.listOwned(userId));

    if (!canManageAccount(getActorRole(actor), rank)) {
      throw new ApiException(
        HttpStatus.FORBIDDEN,
        'FORBIDDEN',
        'Kontem o tej randze zarządza tylko Administrator.',
      );
    }

    return user;
  }
}
