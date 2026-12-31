import { z } from 'zod';

import type { RoleKey } from './permissions.js';

export type CharacterStatus = 'approved' | 'draft' | 'pending' | 'rejected';

export type CharacterSummary = {
  firstName: string;
  id: string;
  role: RoleKey;
  status: CharacterStatus;
};

/** What other players see of an account: only its approved characters */
export type AccountProfile = { characters: CharacterSummary[]; id: string };

export const characterNameSchema = z
  .string()
  .transform((value) => value.normalize('NFC').trim().replace(/\s+/g, ' '))
  .pipe(
    z
      .string()
      .min(2, 'Imię musi mieć co najmniej 2 znaki.')
      .max(40, 'Imię może mieć najwyżej 40 znaków.')
      .regex(
        /^\p{L}[\p{L} '’-]*$/u,
        'Imię może zawierać tylko litery, spacje, apostrofy i łączniki.',
      ),
  );

export const createCharacterSchema = z.object({ firstName: characterNameSchema });

export type CreateCharacterInput = z.infer<typeof createCharacterSchema>;

export const setActiveCharacterSchema = z.object({ characterId: z.uuid() });

export type SetActiveCharacterInput = z.infer<typeof setActiveCharacterSchema>;
