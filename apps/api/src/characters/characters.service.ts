import { HttpStatus, Inject, Injectable } from '@nestjs/common';

import type {
  CharacterSummary,
  CreateStaffProfileInput,
  RoleKey,
  StaffRoleKey,
} from '@mageguildwars/contracts';
import { and, asc, characters, type Database, eq, ilike, inArray, isNull } from '@mageguildwars/db';

import { ApiException } from '../common/api.exception';
import { type DbExecutor, DRIZZLE } from '../database/database.module';
import { toContainsPattern } from '../database/like-pattern';
import { getUniqueViolation } from '../database/unique-violation';
import { PermissionsService } from '../permissions/permissions.service';
import { UsersService } from '../users/users.service';

type Character = typeof characters.$inferSelect;

type NewCharacter = Pick<
  typeof characters.$inferInsert,
  'firstName' | 'roleId' | 'status' | 'userId'
>;

const toSummary = (character: Character, role: RoleKey): CharacterSummary => ({
  firstName: character.firstName,
  id: character.id,
  role,
  status: character.status,
});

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

  createPlayer(userId: string, firstName: string) {
    return this.create({ firstName, status: 'draft', userId }, 'player');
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
    const character = await this.findOwned(userId, characterId);

    if (!character) {
      throw createNotFoundError();
    }

    await this.users.setActiveCharacter(userId, character.id);
  }

  /** The first character of an account becomes active right away */
  private async create(
    values: Omit<NewCharacter, 'roleId'>,
    role: RoleKey,
  ): Promise<CharacterSummary> {
    const [roleId, user] = await Promise.all([
      this.permissions.getRoleId(role),
      this.users.findById(values.userId),
    ]);

    return this.db.transaction(async (tx) => {
      const character = await this.insert({ ...values, roleId }, tx);

      if (!user?.activeCharacterId) {
        await this.users.setActiveCharacter(values.userId, character.id, tx);
      }

      return toSummary(character, role);
    });
  }

  private async findOwned(userId: string, characterId: string): Promise<Character | undefined> {
    const [character] = await this.db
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
    try {
      const [character] = await tx.insert(characters).values(values).returning();

      return character!;
    } catch (error) {
      if (getUniqueViolation(error) !== 'characters_first_name_lower_unique') {
        throw error;
      }

      const message = 'Postać o tym imieniu już istnieje.';
      throw new ApiException(HttpStatus.CONFLICT, 'NAME_TAKEN', message, { firstName: message });
    }
  }
}
