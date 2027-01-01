import { z } from 'zod';

import type { BbNode } from './bbcode/index.js';
import type { CharacterName, CharacterSource } from './character.js';
import { moderationReasonSchema } from './moderation.js';
import type { CharacterTitle } from './title.js';

type CardText = 'appearance' | 'backstory' | 'personality' | 'signature' | 'trivia';

/** A card to read; what this reader may not see is already removed from the texts */
export type CharacterCard = Omit<CharacterSource, 'editableFields' | 'role' | CardText> &
  Record<CardText, BbNode[] | null> & {
    canEdit: boolean;
    /** Part of the private card: `null` for those who may not see it */
    pd: PdBalance | null;
    /** Present only while the card waits and the reader has the right to approve cards */
    review: CardReview | null;
    /** From the one given first */
    titles: CharacterTitle[];
  };

export type PdBalance = { available: number; total: number };

/** The story with the basic data comes first, the whole card with what was bought for PD comes last */
export type CardStage = 'final' | 'story';

export type CardReview = {
  /** False for a card from the reviewer's own account, unless an Administrator reads it */
  canDecide: boolean;
  stage: CardStage;
  submittedAt: string;
};

/** A card that waits for a decision */
export type PendingCard = CardReview &
  Omit<CharacterName, 'isDeleted' | 'role'> & {
    guildId: string | null;
    /** Account of the character */
    userId: string;
  };

/** Names the submission that was read, so that a card changed in the meantime is not decided on */
export const cardApprovalSchema = z.object({ submittedAt: z.iso.datetime() });

export type CardApprovalInput = z.infer<typeof cardApprovalSchema>;

export const STARTING_PD_MAX = 60;

const STARTING_PD_MESSAGE = `Podaj liczbę całkowitą od 0 do ${STARTING_PD_MAX}.`;

export const startingPdSchema = z.object({
  /** A form sends text; an empty field must not pass as 0 */
  startingPd: z.preprocess(
    (value) => (typeof value === 'string' && value.trim() !== '' ? Number(value) : value),
    z
      .number(STARTING_PD_MESSAGE)
      .int(STARTING_PD_MESSAGE)
      .min(0, STARTING_PD_MESSAGE)
      .max(STARTING_PD_MAX, STARTING_PD_MESSAGE),
  ),
});

export const storyApprovalSchema = cardApprovalSchema.extend(startingPdSchema.shape);

export type StoryApprovalInput = z.infer<typeof storyApprovalSchema>;

export const cardRejectionSchema = cardApprovalSchema.extend(moderationReasonSchema.shape);

export type CardRejectionInput = z.infer<typeof cardRejectionSchema>;
