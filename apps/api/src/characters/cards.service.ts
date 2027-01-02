import { Inject, Injectable } from '@nestjs/common';

import {
  type CharacterCard,
  type CharacterCardField,
  type CharacterCardInput,
  type CharacterSource,
  type CharacterSummary,
  type CreateCharacterInput,
  type CurrentUser,
  isCardWaiting,
  listHiddenFragments,
  parseBbCode,
  redactBbCode,
  REQUIRED_CARD_FIELDS,
  type RoleKey,
} from '@mageguildwars/contracts';
import { characters, type Database, eq } from '@mageguildwars/db';

import { canSeeFragment } from '../common/hidden-content';
import { DRIZZLE } from '../database/database.module';
import { FilesService } from '../files/files.service';
import type { UploadedImage } from '../files/image-upload';
import { GuildsService } from '../guilds/guilds.service';
import { MentionsService } from '../guilds/mentions.service';
import { PermissionsService } from '../permissions/permissions.service';
import { canDecideOnCard, canViewCard, getCardStage, listEditableFields } from './card-access';
import {
  createCardNotFoundError,
  createFieldsError,
  createForbiddenError,
  createRequiredFieldsError,
} from './card-errors';
import { CharactersService } from './characters.service';
import { type Character, findCard, lockCard } from './find-card';
import { withNameConflict } from './name-conflict';
import { TitlesService } from './titles.service';

const TEXT_FIELDS = ['appearance', 'backstory', 'personality', 'signature', 'trivia'] as const;

const countMissionNotes = (text: null | string) =>
  listHiddenFragments(parseBbCode(text ?? '').nodes).filter(({ tag }) => tag === 'misja').length;

/** A card that left the draft cannot lose its required fields */
const assertStaysComplete = (input: CharacterCardInput, current: Character) => {
  const emptied = REQUIRED_CARD_FIELDS.filter(
    (field) => input[field] === null && current[field] !== null,
  );

  if (emptied.length > 0) {
    throw createRequiredFieldsError(emptied);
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
    private readonly characters: CharactersService,
    private readonly files: FilesService,
    private readonly guilds: GuildsService,
    private readonly mentions: MentionsService,
    private readonly permissions: PermissionsService,
    private readonly titles: TitlesService,
  ) {}

  async create(userId: string, input: CreateCharacterInput): Promise<CharacterSummary> {
    await this.assertReferencesExist({ guildId: input.guildId });

    return this.characters.createPlayer(userId, input);
  }

  async getCard(reader: CurrentUser | null, id: string): Promise<CharacterCard> {
    const [character, roleKeys] = await Promise.all([
      findCard(this.db, id),
      this.permissions.getRoleKeysById(),
    ]);
    const isOwn = reader?.activeCharacter?.id === id;
    const role = character && roleKeys.get(character.roleId)!;

    if (!character || !role || !canViewCard({ isOwn, role, status: character.status }, reader)) {
      throw createCardNotFoundError();
    }

    const { status, submittedAt } = character;
    const permissions = reader?.permissions ?? [];
    const stage = getCardStage(status);
    const canReadReason = isOwn || permissions.includes('character.view.other.draft');
    const canSeePrivatePart = isOwn || permissions.includes('character.view.private.other');
    const toNodes = (text: null | string) =>
      text === null
        ? null
        : redactBbCode(parseBbCode(text).nodes, (fragment) =>
            canSeeFragment(fragment, reader, { isAuthor: isOwn }),
          );

    return {
      appearance: toNodes(character.appearance),
      avatar: character.avatar,
      backstory: toNodes(character.backstory),
      birthDate: character.birthDate,
      canEdit:
        listEditableFields(
          { hasGuild: character.guildId !== null, isOwn, role, status },
          permissions,
        ).length > 0,
      firstName: character.firstName,
      guildId: character.guildId,
      guildTitle: character.guildTitle,
      id: character.id,
      lastName: character.lastName,
      origin: character.origin,
      pd: canSeePrivatePart ? { available: character.pdAvailable, total: character.pdTotal } : null,
      personality: toNodes(character.personality),
      rejectionReason: canReadReason ? character.rejectionReason : null,
      review:
        reader && submittedAt && stage && permissions.includes('character.approve')
          ? {
              canDecide: canDecideOnCard(character, reader),
              stage,
              submittedAt: submittedAt.toISOString(),
            }
          : null,
      signature: toNodes(character.signature),
      status,
      titles: await this.titles.listOfCharacter(id),
      trivia: toNodes(character.trivia),
    };
  }

  async getSource(actor: CurrentUser, id: string): Promise<CharacterSource> {
    const [card, roleKeys] = await Promise.all([
      findCard(this.db, id),
      this.permissions.getRoleKeysById(),
    ]);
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
      rejectionReason: character.rejectionReason,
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
    const [card, roleKeys] = await Promise.all([
      findCard(this.db, id),
      this.permissions.getRoleKeysById(),
    ]);
    this.getEditable(actor, id, card, roleKeys);
    await this.assertReferencesExist(fields);

    const replacedAvatar = await this.files.withSavedImage(avatarFile, 'avatar', (uploaded) =>
      withNameConflict(() =>
        this.db.transaction(async (tx) => {
          // Checked again on a locked row: the card may have been submitted or approved meanwhile
          const { character, editableFields, isOwn, role } = this.getEditable(
            actor,
            id,
            await lockCard(tx, id),
            roleKeys,
          );
          const avatar = uploaded ?? (avatarLink || character.avatar);
          const next = { ...fields, avatar };
          // A form may repeat a value that is already locked, e.g. a guild that it has just saved
          const changed = (Object.keys(next) as CharacterCardField[]).filter(
            (field) => next[field] !== character[field],
          );

          if (!changed.every((field) => editableFields.includes(field))) {
            throw createForbiddenError('Nie możesz już zmienić części tych danych.');
          }

          if (role === 'player' && character.status !== 'draft') {
            assertStaysComplete(fields, character);
          }

          if (!isOwn || !actor.permissions.includes('content.use.mission')) {
            assertNoNewMissionNotes(fields, character);
          }

          await tx.update(characters).set(next).where(eq(characters.id, id));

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
        { hasGuild: character.guildId !== null, isOwn, role, status: character.status },
        permissions,
      );

      if (editableFields.length > 0) {
        return { character, editableFields, isOwn, role };
      }
    }

    if (isOwn) {
      throw createForbiddenError(
        character && isCardWaiting(character.status)
          ? 'Karta czeka na zatwierdzenie, więc nie można jej teraz zmienić.'
          : undefined,
      );
    }

    throw createCardNotFoundError();
  }
}
