import { z } from 'zod';

import type { CharacterName } from './character.js';
import { lineSchema } from './line.js';

/** A title on a card, for everybody who reads it */
export type CharacterTitle = { description: string; id: string; name: string };

export type TitleSummary = CharacterTitle & { holderCount: number };

export type TitleHolder = Omit<CharacterName, 'isDeleted' | 'role'>;

export type TitleDetails = CharacterTitle & { holders: TitleHolder[] };

export const titleSchema = z.object({
  description: lineSchema.pipe(
    z.string().min(1, 'Podaj opis tytułu.').max(300, 'Opis może mieć najwyżej 300 znaków.'),
  ),
  name: lineSchema.pipe(
    z
      .string()
      .min(2, 'Nazwa musi mieć co najmniej 2 znaki.')
      .max(60, 'Nazwa może mieć najwyżej 60 znaków.'),
  ),
});

export type TitleInput = z.infer<typeof titleSchema>;
