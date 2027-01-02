import { HttpStatus, Inject, Injectable } from '@nestjs/common';

import type {
  CharacterName,
  CharacterSummary,
  CreateCharacterInput,
  CreateStaffProfileInput,
  CurrentUser,
  GuildMember,
  RoleKey,
  StaffRoleKey,
} from '@mageguildwars/contracts';
import {
  and,
  asc,
  characters,
  type Database,
  desc,
  eq,
  ilike,
  inArray,
  isNull,
  type SQL,
  sql,
} from '@mageguildwars/db';

import { ApiException } from '../common/api.exception';
import { type DbExecutor, DRIZZLE } from '../database/database.module';
import { toContainsPattern } from '../database/like-pattern';
import { stripAccents } from '../database/strip-accents';
import { PermissionsService } from '../permissions/permissions.service';
import { UsersService } from '../users/users.service';
import { createForbiddenError } from './card-errors';
import { type Character, findCard, lockCard } from './find-card';
import { withNameConflict } from './name-conflict';

type NewCharacter = Pick<
  typeof characters.$inferInsert,
  'firstName' | 'guildId' | 'lastName' | 'roleId' | 'status' | 'userId'
>;

const toSummary = (character: Character, role: RoleKey): CharacterSummary => ({
  firstName: character.firstName,
  id: character.id,
  role,
  status: character.status,
});

const SEARCH_RESULTS_LIMIT = 10;

const createNotFoundError = () =>
  new ApiException(HttpStatus.NOT_FOUND, 'NOT_FOUND', 'Nie znaleziono tej postaci.');

@Injectable()
export class CharactersService {
  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly permissions: PermissionsService,
    private readonly users: UsersService,
  ) {}

  async findActive(userId: string, characterId: string) {
    const [character, roleKeys] = await Promise.all([
      this.findOwned(userId, characterId),
      this.permissions.getRoleKeysById(),
    ]);

    return (
      character && {
        guildId: character.status === 'approved' ? character.guildId : null,
        roleId: character.roleId,
        summary: toSummary(character, roleKeys.get(character.roleId)!),
      }
    );
  }

  async listOwned(userId: string): Promise<CharacterSummary[]> {
    return (await this.listByOwners([userId])).get(userId) ?? [];
  }

  /** Characters grouped by account; accounts without any are left out */
  async listByOwners(userIds: string[]): Promise<Map<string, CharacterSummary[]>> {
    const [rows, roleKeys] = await Promise.all([
      this.db
        .select()
        .from(characters)
        .where(and(inArray(characters.userId, userIds), isNull(characters.deletedAt)))
        .orderBy(asc(characters.createdAt)),
      this.permissions.getRoleKeysById(),
    ]);

    const byOwner = new Map<string, CharacterSummary[]>();

    for (const row of rows) {
      const owned = byOwner.get(row.userId) ?? [];
      owned.push(toSummary(row, roleKeys.get(row.roleId)!));
      byOwner.set(row.userId, owned);
    }

    return byOwner;
  }

  /** Finds names regardless of accents; those that start with the text come first */
  searchNames(search: string): Promise<CharacterName[]> {
    const fullName = stripAccents(
      sql`concat_ws(' ', ${characters.firstName}, ${characters.lastName})`,
    );
    const pattern = toContainsPattern(search);

    return this.selectNames(
      and(sql`${fullName} ilike ${stripAccents(pattern)}`, isNull(characters.deletedAt)),
      {
        limit: SEARCH_RESULTS_LIMIT,
        order: [
          desc(sql`${fullName} ilike ${stripAccents(pattern.slice(1))}`),
          asc(characters.firstName),
        ],
      },
    );
  }

  /** Includes deleted characters, because old texts may still point at them */
  findNames(ids: string[]): Promise<CharacterName[]> {
    return this.selectNames(inArray(characters.id, ids));
  }

  async findOwnerIdsByName(search: string): Promise<string[]> {
    const rows = await this.db
      .selectDistinct({ userId: characters.userId })
      .from(characters)
      .where(
        and(ilike(characters.firstName, toContainsPattern(search)), isNull(characters.deletedAt)),
      );

    return rows.map(({ userId }) => userId);
  }

  async findOwnerIdsByRoles(roles: readonly RoleKey[]): Promise<string[]> {
    const roleKeys = await this.permissions.getRoleKeysById();
    const roleIds = [...roleKeys].filter(([, key]) => roles.includes(key)).map(([id]) => id);
    const rows = await this.db
      .selectDistinct({ userId: characters.userId })
      .from(characters)
      .where(and(inArray(characters.roleId, roleIds), isNull(characters.deletedAt)));

    return rows.map(({ userId }) => userId);
  }

  async listApproved(userId: string): Promise<CharacterSummary[]> {
    const owned = await this.listOwned(userId);

    return owned.filter(({ status }) => status === 'approved');
  }

  async listGuildMembers(guildId: string): Promise<GuildMember[]> {
    const members = await this.db
      .select({
        avatar: characters.avatar,
        firstName: characters.firstName,
        guildTitle: characters.guildTitle,
        id: characters.id,
        lastName: characters.lastName,
      })
      .from(characters)
      .where(
        and(
          eq(characters.guildId, guildId),
          eq(characters.status, 'approved'),
          isNull(characters.deletedAt),
        ),
      );

    return members.sort((a, b) => a.firstName.localeCompare(b.firstName, 'pl'));
  }

  /** Nobody will use the characters of a deleted account, so their cards need no decision */
  async withdrawPending(userId: string, tx: DbExecutor) {
    await tx
      .update(characters)
      .set({ status: 'draft' })
      .where(and(eq(characters.userId, userId), eq(characters.status, 'pending')));
    await tx
      .update(characters)
      .set({ status: 'story_approved' })
      .where(and(eq(characters.userId, userId), eq(characters.status, 'final_pending')));
  }

  createPlayer(userId: string, input: CreateCharacterInput) {
    return this.create({ ...input, status: 'draft', userId }, 'player');
  }

  /** A staff profile has no card, so there is nothing to approve */
  createStaff(userId: string, { firstName, role }: CreateStaffProfileInput) {
    return this.create({ firstName, status: 'approved', userId }, role);
  }

  async changeStaffRole(userId: string, characterId: string, role: StaffRoleKey) {
    const [character, playerRoleId, roleId] = await Promise.all([
      this.findOwned(userId, characterId),
      this.permissions.getRoleId('player'),
      this.permissions.getRoleId(role),
    ]);

    if (!character || character.roleId === playerRoleId) {
      throw createNotFoundError();
    }

    await this.db.update(characters).set({ roleId }).where(eq(characters.id, character.id));
  }

  /** Bootstraps the system: works only until the first Administrator exists */
  async createFirstAdmin(userId: string, firstName: string) {
    const roleId = await this.permissions.getRoleId('admin');

    await this.db.transaction(async (tx) => {
      const [existing] = await tx
        .select({ id: characters.id })
        .from(characters)
        .where(and(eq(characters.roleId, roleId), isNull(characters.deletedAt)))
        .limit(1);

      if (existing) {
        throw new Error('An Administrator already exists');
      }

      const character = await this.insert({ firstName, roleId, status: 'approved', userId }, tx);
      await this.users.setActiveCharacter(userId, character.id, tx);
    });
  }

  async setActive(userId: string, characterId: string) {
    await this.db.transaction(async (tx) => {
      await this.users.lockActiveCharacterId(userId, tx);

      if (!(await this.findOwned(userId, characterId, tx))) {
        throw createNotFoundError();
      }

      await this.users.setActiveCharacter(userId, characterId, tx);
    });
  }

  /** The row stays for the sake of old posts; an account left without its active character gets the oldest one */
  async remove(actor: CurrentUser, id: string) {
    const userId = (await findCard(this.db, id))?.userId;

    if (!userId) {
      throw createNotFoundError();
    }

    await this.db.transaction(async (tx) => {
      const activeId = await this.users.lockActiveCharacterId(userId, tx);

      if (!(await lockCard(tx, id))) {
        throw createNotFoundError();
      }

      // Also keeps at least one Administrator
      if (userId === actor.id && activeId === id) {
        throw createForbiddenError('Nie możesz usunąć postaci, której teraz używasz.');
      }

      await tx.update(characters).set({ deletedAt: new Date() }).where(eq(characters.id, id));

      if (activeId === id) {
        const [oldest] = await tx
          .select({ id: characters.id })
          .from(characters)
          .where(and(eq(characters.userId, userId), isNull(characters.deletedAt)))
          .orderBy(asc(characters.createdAt))
          .limit(1);

        await this.users.setActiveCharacter(userId, oldest?.id ?? null, tx);
      }
    });
  }

  /** The first character of an account becomes active right away */
  private async create(
    values: Omit<NewCharacter, 'roleId'>,
    role: RoleKey,
  ): Promise<CharacterSummary> {
    const roleId = await this.permissions.getRoleId(role);

    return this.db.transaction(async (tx) => {
      const activeId = await this.users.lockActiveCharacterId(values.userId, tx);
      const character = await this.insert({ ...values, roleId }, tx);

      if (!activeId) {
        await this.users.setActiveCharacter(values.userId, character.id, tx);
      }

      return toSummary(character, role);
    });
  }

  /** Cards that are not approved stay unknown to other players */
  private async selectNames(
    filter: SQL | undefined,
    { limit, order = [] }: { limit?: number; order?: SQL[] } = {},
  ): Promise<CharacterName[]> {
    const query = this.db
      .select({
        deletedAt: characters.deletedAt,
        firstName: characters.firstName,
        id: characters.id,
        lastName: characters.lastName,
        roleId: characters.roleId,
      })
      .from(characters)
      .where(and(eq(characters.status, 'approved'), filter))
      .orderBy(...order);
    const [rows, roleKeys] = await Promise.all([
      limit ? query.limit(limit) : query,
      this.permissions.getRoleKeysById(),
    ]);

    return rows.map(({ deletedAt, roleId, ...name }) => ({
      ...name,
      isDeleted: deletedAt !== null,
      role: roleKeys.get(roleId)!,
    }));
  }

  private async findOwned(
    userId: string,
    characterId: string,
    tx: DbExecutor = this.db,
  ): Promise<Character | undefined> {
    const [character] = await tx
      .select()
      .from(characters)
      .where(
        and(
          eq(characters.id, characterId),
          eq(characters.userId, userId),
          isNull(characters.deletedAt),
        ),
      );

    return character;
  }

  private async insert(values: NewCharacter, tx: DbExecutor): Promise<Character> {
    return withNameConflict(async () => {
      const [character] = await tx.insert(characters).values(values).returning();

      return character!;
    });
  }
}
