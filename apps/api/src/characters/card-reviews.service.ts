import { HttpStatus, Inject, Injectable } from '@nestjs/common';

import {
  type CardApprovalInput,
  type CardRejectionInput,
  type CharacterStatus,
  type CurrentUser,
  type PendingCard,
  REQUIRED_CARD_FIELDS,
  type StoryApprovalInput,
} from '@mageguildwars/contracts';
import { and, asc, characters, type Database, eq, inArray, isNull } from '@mageguildwars/db';

import { ApiException } from '../common/api.exception';
import { type DbExecutor, DRIZZLE } from '../database/database.module';
import { PermissionsService } from '../permissions/permissions.service';
import { canDecideOnCard, getCardStage } from './card-access';
import {
  createCardNotFoundError,
  createForbiddenError,
  createRequiredFieldsError,
} from './card-errors';
import { type Character, lockCard } from './find-card';
import { PdService } from './pd.service';

type CardState = Partial<
  Pick<
    typeof characters.$inferInsert,
    'rejectionReason' | 'reviewedAt' | 'reviewedBy' | 'status' | 'submittedAt'
  >
>;

type StatusChange = Partial<Record<CharacterStatus, CharacterStatus>>;

const SUBMITTED: StatusChange = {
  draft: 'pending',
  rejected: 'pending',
  story_approved: 'final_pending',
};

const WITHDRAWN: StatusChange = { final_pending: 'story_approved', pending: 'draft' };

const createChangedError = (message: string) =>
  new ApiException(HttpStatus.CONFLICT, 'CARD_CHANGED', message);

/** The way of a card from a draft to the game: docs/data-model/character.md, "Cykl życia karty postaci" */
@Injectable()
export class CardReviewsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly pd: PdService,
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
        status: characters.status,
        submittedAt: characters.submittedAt,
        userId: characters.userId,
      })
      .from(characters)
      .where(
        and(inArray(characters.status, ['pending', 'final_pending']), isNull(characters.deletedAt)),
      )
      .orderBy(asc(characters.submittedAt));

    return rows.map(({ status, submittedAt, ...card }) => ({
      ...card,
      canDecide: canDecideOnCard(card, actor),
      stage: getCardStage(status)!,
      submittedAt: submittedAt!.toISOString(),
    }));
  }

  async submit(actor: CurrentUser, id: string) {
    await this.changeOwn(actor, id, (character) => {
      const status = SUBMITTED[character.status];

      if (!status) {
        throw createChangedError('Ta karta została już wysłana.');
      }

      const missing = REQUIRED_CARD_FIELDS.filter((field) => !character[field]);

      if (missing.length > 0) {
        throw createRequiredFieldsError(missing);
      }

      return { status, submittedAt: new Date() };
    });
  }

  async withdraw(actor: CurrentUser, id: string) {
    await this.changeOwn(actor, id, (character) => {
      const status = WITHDRAWN[character.status];

      if (!status) {
        throw createChangedError('Ta karta nie czeka już na zatwierdzenie. Odśwież stronę.');
      }

      return { status };
    });
  }

  async approveStory(
    actor: CurrentUser,
    id: string,
    { startingPd, submittedAt }: StoryApprovalInput,
  ) {
    await this.decide(
      actor,
      id,
      submittedAt,
      { pending: { rejectionReason: null, status: 'story_approved' } },
      (tx) => this.pd.grantStarting(tx, actor, { amount: startingPd, characterId: id }),
    );
  }

  async approve(actor: CurrentUser, id: string, { submittedAt }: CardApprovalInput) {
    await this.decide(actor, id, submittedAt, {
      final_pending: { rejectionReason: null, status: 'approved' },
    });
  }

  async reject(actor: CurrentUser, id: string, { reason, submittedAt }: CardRejectionInput) {
    await this.decide(actor, id, submittedAt, {
      final_pending: { rejectionReason: reason, status: 'story_approved' },
      pending: { rejectionReason: reason, status: 'rejected' },
    });
  }

  /** `decisions` are keyed by the state they apply to, so that none reaches the other stage */
  private async decide(
    actor: CurrentUser,
    id: string,
    submittedAt: string,
    decisions: Partial<Record<CharacterStatus, CardState>>,
    onDecided?: (tx: DbExecutor) => Promise<void>,
  ) {
    const getChange = (character: Character) => {
      const decision = decisions[character.status];

      // A withdrawn card may have been changed and sent again since the actor read it
      if (!decision || character.submittedAt?.getTime() !== new Date(submittedAt).getTime()) {
        throw createChangedError(
          'Ta karta zmieniła się od czasu, gdy ją otwarto. Odśwież stronę i sprawdź ją jeszcze raz.',
        );
      }

      if (!canDecideOnCard(character, actor)) {
        throw createForbiddenError('Kartę z Twojego konta sprawdza ktoś inny z obsługi.');
      }

      return { ...decision, reviewedAt: new Date(), reviewedBy: actor.id };
    };

    await this.change(id, getChange, onDecided);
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

  private async change(
    id: string,
    getChange: (character: Character) => CardState,
    onChanged?: (tx: DbExecutor) => Promise<void>,
  ) {
    const playerRoleId = await this.permissions.getRoleId('player');

    await this.db.transaction(async (tx) => {
      const character = await lockCard(tx, id);

      // A staff profile has no card
      if (character?.roleId !== playerRoleId) {
        throw createCardNotFoundError();
      }

      await tx.update(characters).set(getChange(character)).where(eq(characters.id, id));
      await onChanged?.(tx);
    });
  }
}
