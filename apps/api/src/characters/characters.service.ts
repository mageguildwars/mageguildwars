import { HttpStatus, Inject, Injectable } from '@nestjs/common';

import type { CharacterSummary, RoleKey } from '@mageguildwars/contracts';
import { and, asc, characters, type Database, eq, isNull } from '@mageguildwars/db';

import { ApiException } from '../common/api.exception';
import { type DbExecutor, DRIZZLE } from '../database/database.module';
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
        roleId: character.roleId,
        summary: toSummary(character, roleKeys.get(character.roleId)!),
      }
    );
  }

  async listOwned(userId: string): Promise<CharacterSummary[]> {
    const [rows, roleKeys] = await Promise.all([
      this.db
        .select()
        .from(characters)
        .where(and(eq(characters.userId, userId), isNull(characters.deletedAt)))
        .orderBy(asc(characters.createdAt)),
      this.permissions.getRoleKeysById(),
    ]);

    return rows.map((row) => toSummary(row, roleKeys.get(row.roleId)!));
  }

  async listApproved(userId: string): Promise<CharacterSummary[]> {
    const owned = await this.listOwned(userId);

    return owned.filter(({ status }) => status === 'approved');
  }

  /** Creates a player character; the first one becomes active right away */
  async createPlayer(userId: string, firstName: string): Promise<CharacterSummary> {
    const [roleId, user] = await Promise.all([
      this.permissions.getRoleId('player'),
      this.users.findById(userId),
    ]);

    return this.db.transaction(async (tx) => {
      const character = await this.insert({ firstName, roleId, userId }, tx);

      if (!user?.activeCharacterId) {
        await this.users.setActiveCharacter(userId, character.id, tx);
      }

      return toSummary(character, 'player');
    });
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
      throw new ApiException(HttpStatus.NOT_FOUND, 'NOT_FOUND', 'Nie znaleziono tej postaci.');
    }

    await this.users.setActiveCharacter(userId, character.id);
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
