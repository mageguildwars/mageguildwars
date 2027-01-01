import { HttpStatus, Inject, Injectable } from '@nestjs/common';

import type {
  CharacterTitle,
  TitleDetails,
  TitleInput,
  TitleSummary,
} from '@mageguildwars/contracts';
import {
  and,
  asc,
  characters,
  characterTitles,
  count,
  type Database,
  eq,
  isNull,
  titles,
} from '@mageguildwars/db';

import { ApiException } from '../common/api.exception';
import { type DbExecutor, DRIZZLE } from '../database/database.module';
import { createNameConflictGuard } from '../database/name-conflict';
import { PermissionsService } from '../permissions/permissions.service';
import { lockCard } from './find-card';

const TITLE_FIELDS = { description: titles.description, id: titles.id, name: titles.name };

const createNotFoundError = () =>
  new ApiException(HttpStatus.NOT_FOUND, 'NOT_FOUND', 'Nie znaleziono tego tytułu.');

const withNameConflict = createNameConflictGuard({
  constraint: 'titles_name_lower_unique',
  field: 'name',
  message: 'Tytuł o tej nazwie już istnieje.',
});

@Injectable()
export class TitlesService {
  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly permissions: PermissionsService,
  ) {}

  async list(): Promise<TitleSummary[]> {
    const rows = await this.db
      .select({ ...TITLE_FIELDS, holderCount: count(characters.id) })
      .from(titles)
      .leftJoin(characterTitles, eq(characterTitles.titleId, titles.id))
      // Deleted characters keep their titles, but nobody sees them
      .leftJoin(
        characters,
        and(eq(characters.id, characterTitles.characterId), isNull(characters.deletedAt)),
      )
      .groupBy(titles.id);

    return rows.sort((a, b) => a.name.localeCompare(b.name, 'pl'));
  }

  /** In the order in which the character got them */
  listOfCharacter(characterId: string): Promise<CharacterTitle[]> {
    return this.db
      .select(TITLE_FIELDS)
      .from(characterTitles)
      .innerJoin(titles, eq(titles.id, characterTitles.titleId))
      .where(eq(characterTitles.characterId, characterId))
      .orderBy(asc(characterTitles.assignedAt));
  }

  async getDetails(id: string): Promise<TitleDetails> {
    const [[title], holders] = await Promise.all([
      this.db.select(TITLE_FIELDS).from(titles).where(eq(titles.id, id)),
      this.db
        .select({
          firstName: characters.firstName,
          id: characters.id,
          lastName: characters.lastName,
        })
        .from(characterTitles)
        .innerJoin(characters, eq(characters.id, characterTitles.characterId))
        .where(and(eq(characterTitles.titleId, id), isNull(characters.deletedAt))),
    ]);

    if (!title) {
      throw createNotFoundError();
    }

    return {
      ...title,
      holders: holders.sort((a, b) => a.firstName.localeCompare(b.firstName, 'pl')),
    };
  }

  async create(input: TitleInput): Promise<{ id: string }> {
    return withNameConflict(async () => {
      const [title] = await this.db.insert(titles).values(input).returning({ id: titles.id });

      return title!;
    });
  }

  async update(id: string, input: TitleInput) {
    const updated = await withNameConflict(() =>
      this.db.update(titles).set(input).where(eq(titles.id, id)).returning({ id: titles.id }),
    );

    if (updated.length === 0) {
      throw createNotFoundError();
    }
  }

  /** Characters that have the title lose it */
  async remove(id: string) {
    const removed = await this.db
      .delete(titles)
      .where(eq(titles.id, id))
      .returning({ id: titles.id });

    if (removed.length === 0) {
      throw createNotFoundError();
    }
  }

  async assign(id: string, characterId: string, assignedBy: string) {
    const playerRoleId = await this.permissions.getRoleId('player');

    await this.db.transaction(async (tx) => {
      await this.lockTitle(tx, id);
      const character = await lockCard(tx, characterId);

      // Titles show only on a public card, which drafts and staff profiles do not have
      if (character?.roleId !== playerRoleId || character.status !== 'approved') {
        throw new ApiException(
          HttpStatus.NOT_FOUND,
          'NOT_FOUND',
          'Tytuł można nadać tylko zatwierdzonej postaci gracza.',
        );
      }

      await tx
        .insert(characterTitles)
        .values({ assignedBy, characterId, titleId: id })
        .onConflictDoNothing();
    });
  }

  async takeAway(id: string, characterId: string) {
    await this.db
      .delete(characterTitles)
      .where(and(eq(characterTitles.titleId, id), eq(characterTitles.characterId, characterId)));
  }

  /** Keeps the title from being deleted while it is given */
  private async lockTitle(tx: DbExecutor, id: string) {
    const [title] = await tx
      .select({ id: titles.id })
      .from(titles)
      .where(eq(titles.id, id))
      .for('key share');

    if (!title) {
      throw createNotFoundError();
    }
  }
}
