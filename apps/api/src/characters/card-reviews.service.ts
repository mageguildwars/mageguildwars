import { HttpStatus, Inject, Injectable } from '@nestjs/common';

import {
  type CardApprovalInput,
  type CardRejectionInput,
  type CurrentUser,
  type PendingCard,
  REQUIRED_CARD_FIELDS,
} from '@mageguildwars/contracts';
import { and, asc, characters, type Database, eq, isNull } from '@mageguildwars/db';

import { ApiException } from '../common/api.exception';
import { DRIZZLE } from '../database/database.module';
import { PermissionsService } from '../permissions/permissions.service';
import { canDecideOnCard } from './card-access';
import {
  createCardNotFoundError,
  createForbiddenError,
  createRequiredFieldsError,
} from './card-errors';
import { type Character, lockCard } from './find-card';

type CardState = Partial<
  Pick<
    typeof characters.$inferInsert,
    'rejectionReason' | 'reviewedAt' | 'reviewedBy' | 'status' | 'submittedAt'
  >
>;

const createChangedError = (message: string) =>
  new ApiException(HttpStatus.CONFLICT, 'CARD_CHANGED', message);

/** The way of a card from a draft to the game: docs/data-model/character.md, "Cykl życia karty postaci" */
@Injectable()
export class CardReviewsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly permissions: PermissionsService,
  ) {}

  /** The longest waiting come first */
  async listPending(actor: CurrentUser): Promise<PendingCard[]> {
    const rows = await this.db
      .select({
        firstName: characters.firstName,
        guildId: characters.guildId,
        id: characters.id,
        lastName: characters.lastName,
        submittedAt: characters.submittedAt,
        userId: characters.userId,
      })
      .from(characters)
      .where(and(eq(characters.status, 'pending'), isNull(characters.deletedAt)))
      .orderBy(asc(characters.submittedAt));

    return rows.map(({ submittedAt, ...card }) => ({
      ...card,
      canDecide: canDecideOnCard(card, actor),
      submittedAt: submittedAt!.toISOString(),
    }));
  }

  async submit(actor: CurrentUser, id: string) {
    await this.changeOwn(actor, id, (character) => {
      if (character.status !== 'draft' && character.status !== 'rejected') {
        throw createChangedError('Ta karta została już wysłana.');
      }

      const missing = REQUIRED_CARD_FIELDS.filter((field) => !character[field]);

      if (missing.length > 0) {
        throw createRequiredFieldsError(missing);
      }

      return { status: 'pending', submittedAt: new Date() };
    });
  }

  async withdraw(actor: CurrentUser, id: string) {
    await this.changeOwn(actor, id, ({ status }) => {
      if (status !== 'pending') {
        throw createChangedError('Ta karta nie czeka już na zatwierdzenie. Odśwież stronę.');
      }

      return { status: 'draft' };
    });
  }

  async approve(actor: CurrentUser, id: string, { submittedAt }: CardApprovalInput) {
    await this.decide(actor, id, submittedAt, { rejectionReason: null, status: 'approved' });
  }

  async reject(actor: CurrentUser, id: string, { reason, submittedAt }: CardRejectionInput) {
    await this.decide(actor, id, submittedAt, { rejectionReason: reason, status: 'rejected' });
  }

  private async decide(actor: CurrentUser, id: string, submittedAt: string, decision: CardState) {
    await this.change(id, (character) => {
      // A withdrawn card may have been changed and sent again since the actor read it
      if (
        character.status !== 'pending' ||
        character.submittedAt?.getTime() !== new Date(submittedAt).getTime()
      ) {
        throw createChangedError(
          'Ta karta zmieniła się od czasu, gdy ją otwarto. Odśwież stronę i sprawdź ją jeszcze raz.',
        );
      }

      if (!canDecideOnCard(character, actor)) {
        throw createForbiddenError('Kartę z Twojego konta sprawdza ktoś inny z obsługi.');
      }

      return { ...decision, reviewedAt: new Date(), reviewedBy: actor.id };
    });
  }

  /** Only the active character is the own one */
  private async changeOwn(
    { activeCharacter }: CurrentUser,
    id: string,
    getChange: (character: Character) => CardState,
  ) {
    if (activeCharacter?.id !== id) {
      throw createCardNotFoundError();
    }

    await this.change(id, getChange);
  }

  private async change(id: string, getChange: (character: Character) => CardState) {
    const playerRoleId = await this.permissions.getRoleId('player');

    await this.db.transaction(async (tx) => {
      const character = await lockCard(tx, id);

      // A staff profile has no card
      if (character?.roleId !== playerRoleId) {
        throw createCardNotFoundError();
      }

      await tx.update(characters).set(getChange(character)).where(eq(characters.id, id));
    });
  }
}
