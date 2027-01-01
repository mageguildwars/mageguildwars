import { z } from 'zod';

import type { BbNode } from './bbcode/index.js';
import type { CharacterName, CharacterSource } from './character.js';
import { moderationReasonSchema } from './moderation.js';

type CardText = 'appearance' | 'backstory' | 'personality' | 'signature' | 'trivia';

/** A card to read; what this reader may not see is already removed from the texts */
export type CharacterCard = Omit<CharacterSource, 'editableFields' | 'role' | CardText> &
  Record<CardText, BbNode[] | null> & {
    canEdit: boolean;
    /** Present only while the card waits and the reader has the right to approve cards */
    review: CardReview | null;
  };

export type CardReview = {
  /** False for a card from the reviewer's own account, unless an Administrator reads it */
  canDecide: boolean;
  submittedAt: string;
};

/** A card that waits for a decision */
export type PendingCard = CardReview &
  Omit<CharacterName, 'role'> & {
    guildId: string | null;
    /** Account of the character */
    userId: string;
  };

/** Names the submission that was read, so that a card changed in the meantime is not decided on */
export const cardApprovalSchema = z.object({ submittedAt: z.iso.datetime() });

export type CardApprovalInput = z.infer<typeof cardApprovalSchema>;

export const cardRejectionSchema = cardApprovalSchema.extend(moderationReasonSchema.shape);

export type CardRejectionInput = z.infer<typeof cardRejectionSchema>;
