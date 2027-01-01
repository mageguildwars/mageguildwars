import { HttpStatus, Inject, Injectable } from '@nestjs/common';

import {
  type CharacterCardField,
  type CharacterCardInput,
  type CharacterSource,
  type CurrentUser,
  listHiddenFragments,
  parseBbCode,
  REQUIRED_CARD_FIELDS,
  type RoleKey,
} from '@mageguildwars/contracts';
import { and, characters, type Database, eq, isNull } from '@mageguildwars/db';

import { ApiException } from '../common/api.exception';
import { type DbExecutor, DRIZZLE } from '../database/database.module';
import { FilesService } from '../files/files.service';
import type { UploadedImage } from '../files/image-upload';
import { GuildsService } from '../guilds/guilds.service';
import { MentionsService } from '../guilds/mentions.service';
import { PermissionsService } from '../permissions/permissions.service';
import { listEditableFields } from './card-access';
import { withNameConflict } from './name-conflict';

type Character = typeof characters.$inferSelect;

const TEXT_FIELDS = ['appearance', 'backstory', 'personality', 'signature', 'trivia'] as const;

const createFieldsError = (fields: Record<string, string>) =>
  new ApiException(
    HttpStatus.BAD_REQUEST,
    'VALIDATION_FAILED',
    Object.values(fields)[0] ?? '',
    fields,
  );

const createForbiddenError = (message = 'Nie masz do tego uprawnień.') =>
  new ApiException(HttpStatus.FORBIDDEN, 'FORBIDDEN', message);

const countMissionNotes = (text: null | string) =>
  listHiddenFragments(parseBbCode(text ?? '').nodes).filter(({ tag }) => tag === 'misja').length;

/** A card that left the draft cannot lose its required fields */
const assertStaysComplete = (input: CharacterCardInput, current: Character) => {
  const emptied = REQUIRED_CARD_FIELDS.filter(
    (field) => input[field] === null && current[field] !== null,
  );

  if (emptied.length > 0) {
    throw createFieldsError(
      Object.fromEntries(emptied.map((field) => [field, 'To pole jest wymagane.'])),
    );
  }
};

/** Somebody else may keep or remove the notes that are already there, but not add new ones */
const assertNoNewMissionNotes = (input: CharacterCardInput, current: Character) => {
  const changed = TEXT_FIELDS.filter(
    (field) => countMissionNotes(input[field] ?? null) > countMissionNotes(current[field]),
  );

  if (changed.length > 0) {
    throw createFieldsError(
      Object.fromEntries(
        changed.map((field) => [
          field,
          'Znacznik [misja] mogą dodać tylko prowadzący, we własnym tekście.',
        ]),
      ),
    );
  }
};

@Injectable()
export class CardsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly files: FilesService,
    private readonly guilds: GuildsService,
    private readonly mentions: MentionsService,
    private readonly permissions: PermissionsService,
  ) {}

  async getSource(actor: CurrentUser, id: string): Promise<CharacterSource> {
    const [card, roleKeys] = await Promise.all([this.find(id), this.permissions.getRoleKeysById()]);
    const { character, editableFields, role } = this.getEditable(actor, id, card, roleKeys);

    return {
      appearance: character.appearance,
      avatar: character.avatar,
      backstory: character.backstory,
      birthDate: character.birthDate,
      editableFields,
      firstName: character.firstName,
      guildId: character.guildId,
      guildTitle: character.guildTitle,
      id: character.id,
      lastName: character.lastName,
      origin: character.origin,
      personality: character.personality,
      role,
      signature: character.signature,
      status: character.status,
      trivia: character.trivia,
    };
  }

  async update(
    actor: CurrentUser,
    id: string,
    { avatar: avatarLink, ...fields }: CharacterCardInput,
    avatarFile?: UploadedImage,
  ) {
    // Before anything else, so that a stranger learns nothing and leaves no file behind
    const [card, roleKeys] = await Promise.all([this.find(id), this.permissions.getRoleKeysById()]);
    this.getEditable(actor, id, card, roleKeys);
    await this.assertReferencesExist(fields);

    const replacedAvatar = await this.files.withSavedImage(avatarFile, 'avatar', (uploaded) =>
      withNameConflict(() =>
        this.db.transaction(async (tx) => {
          // Checked again on a locked row: the card may have been submitted or approved meanwhile
          const { character, editableFields, isOwn, role } = this.getEditable(
            actor,
            id,
            await this.find(id, tx),
            roleKeys,
          );
          const avatar = uploaded ?? (avatarLink || character.avatar);
          const sent = Object.keys(fields) as CharacterCardField[];

          if (avatar !== character.avatar) {
            sent.push('avatar');
          }

          if (!sent.every((field) => editableFields.includes(field))) {
            throw createForbiddenError('Nie możesz już zmienić części tych danych.');
          }

          if (role === 'player' && character.status !== 'draft') {
            assertStaysComplete(fields, character);
          }

          if (!isOwn || !actor.permissions.includes('content.use.mission')) {
            assertNoNewMissionNotes(fields, character);
          }

          await tx
            .update(characters)
            .set({ ...fields, avatar })
            .where(eq(characters.id, id));

          return avatar === character.avatar ? null : character.avatar;
        }),
      ),
    );

    if (replacedAvatar) {
      await this.files.removeImage(replacedAvatar);
    }
  }

  private async assertReferencesExist({ guildId, ...fields }: CharacterCardInput) {
    if (guildId && !(await this.guilds.exists(guildId))) {
      throw createFieldsError({ guildId: 'Ta gildia już nie istnieje.' });
    }

    await this.mentions.assertExist(
      Object.fromEntries(TEXT_FIELDS.map((field) => [field, fields[field]])),
    );
  }

  /** Inside a transaction the row gets locked */
  private async find(id: string, tx?: DbExecutor): Promise<Character | undefined> {
    const query = (tx ?? this.db)
      .select()
      .from(characters)
      .where(and(eq(characters.id, id), isNull(characters.deletedAt)));
    const [character] = await (tx ? query.for('update') : query);

    return character;
  }

  /** The card with what the actor may change on it, if there is anything */
  private getEditable(
    { activeCharacter, permissions }: CurrentUser,
    id: string,
    character: Character | undefined,
    roleKeys: Map<string, RoleKey>,
  ) {
    const isOwn = activeCharacter?.id === id;

    if (character) {
      const role = roleKeys.get(character.roleId)!;
      const editableFields = listEditableFields(
        { isOwn, role, status: character.status },
        permissions,
      );

      if (editableFields.length > 0) {
        return { character, editableFields, isOwn, role };
      }
    }

    if (isOwn) {
      throw createForbiddenError(
        character?.status === 'pending'
          ? 'Karta czeka na zatwierdzenie, więc nie można jej teraz zmienić.'
          : undefined,
      );
    }

    // The same answer for a missing card and a hidden one, so that drafts stay unknown to others
    throw new ApiException(HttpStatus.NOT_FOUND, 'NOT_FOUND', 'Nie znaleziono tej karty.');
  }
}
