import { z } from 'zod';

import {
  AUDIENCE_MAX_SIZE,
  createBbCodeSchema,
  DESCRIPTION_MAX_LENGTH,
  SIGNATURE_MAX_LENGTH,
} from './bbcode/index.js';
import { imageLinkSchema } from './image.js';
import { createOptionalLineSchema, lineSchema } from './line.js';
import type { RoleKey } from './permissions.js';

export type CharacterStatus =
  'approved' | 'draft' | 'final_pending' | 'pending' | 'rejected' | 'story_approved';

const WAITING_STATUSES: readonly CharacterStatus[] = ['pending', 'final_pending'];

/** The card waits for a decision: first about the story, then about the whole */
export const isCardWaiting = (status: CharacterStatus) => WAITING_STATUSES.includes(status);

const STORY_STATUSES: readonly CharacterStatus[] = ['draft', 'pending', 'rejected'];

/** The story is not approved yet, so the character has no PD */
export const isStoryOpen = (status: CharacterStatus) => STORY_STATUSES.includes(status);

export type CharacterSummary = {
  firstName: string;
  id: string;
  role: RoleKey;
  status: CharacterStatus;
};

/** What other players see of an account: only its approved characters */
export type AccountProfile = { characters: CharacterSummary[]; id: string };

const NAME_PATTERN = /^\p{L}[\p{L} '’-]*$/u;

export const characterNameSchema = lineSchema.pipe(
  z
    .string()
    .min(2, 'Imię musi mieć co najmniej 2 znaki.')
    .max(40, 'Imię może mieć najwyżej 40 znaków.')
    .regex(NAME_PATTERN, 'Imię może zawierać tylko litery, spacje, apostrofy i łączniki.'),
);

const lastNameSchema = createOptionalLineSchema(40, 'Nazwisko').refine(
  (value) => value === null || NAME_PATTERN.test(value),
  'Nazwisko może zawierać tylko litery, spacje, apostrofy i łączniki.',
);

/** The only moment when a player decides on these fields: later they belong to the staff */
export const createCharacterSchema = z.object({
  firstName: characterNameSchema,
  guildId: z.uuid('Wybierz gildię z listy.'),
  /** A form turns an empty field into `null` before it sends the data */
  lastName: lastNameSchema.nullish(),
});

export type CreateCharacterInput = z.infer<typeof createCharacterSchema>;

export const setActiveCharacterSchema = z.object({ characterId: z.uuid() });

export type SetActiveCharacterInput = z.infer<typeof setActiveCharacterSchema>;

const createTextSchema = (maxLength: number) =>
  createBbCodeSchema({ maxLength }).transform((value) => value || null);

const basicFields = {
  birthDate: createOptionalLineSchema(60, 'Data urodzenia'),
  firstName: characterNameSchema,
  guildId: z
    .string()
    .transform((value) => value || null)
    .pipe(z.uuid('Wybierz gildię z listy.').nullable()),
  guildTitle: createOptionalLineSchema(60, 'Ranga w gildii'),
  lastName: lastNameSchema,
  origin: createOptionalLineSchema(60, 'Pochodzenie'),
};

const descriptionFields = {
  appearance: createTextSchema(DESCRIPTION_MAX_LENGTH),
  /** Ignored when a file is sent with the form; empty keeps the current avatar */
  avatar: imageLinkSchema,
  backstory: createTextSchema(DESCRIPTION_MAX_LENGTH),
  personality: createTextSchema(DESCRIPTION_MAX_LENGTH),
  signature: createTextSchema(SIGNATURE_MAX_LENGTH),
  trivia: createTextSchema(DESCRIPTION_MAX_LENGTH),
};

/** Only the fields that were sent are changed, because not everybody may change all of them */
export const characterCardSchema = z.object({ ...basicFields, ...descriptionFields }).partial();

export type CharacterCardInput = z.infer<typeof characterCardSchema>;

export type CharacterCardField = keyof CharacterCardInput;

/** Covered by `character.edit.basic.*` */
export const CHARACTER_BASIC_FIELDS = Object.keys(basicFields) as (keyof typeof basicFields)[];

/** Basic data that the owner does not change after creating the character, not even in a draft */
export const STAFF_ONLY_CARD_FIELDS: readonly CharacterCardField[] = [
  'firstName',
  'lastName',
  'guildId',
  'guildTitle',
];

/** Covered by `character.edit.history.*` */
export const CHARACTER_DESCRIPTION_FIELDS = Object.keys(
  descriptionFields,
) as (keyof typeof descriptionFields)[];

/** A staff profile has nothing more */
export const STAFF_PROFILE_FIELDS: readonly CharacterCardField[] = [
  'firstName',
  'avatar',
  'signature',
];

/** May be empty only in a draft */
export const REQUIRED_CARD_FIELDS = [
  'firstName',
  'birthDate',
  'origin',
  'guildId',
  'avatar',
  'appearance',
  'personality',
  'backstory',
] as const satisfies readonly CharacterCardField[];

/** For the edit form: texts as they were written */
export type CharacterSource = Record<Exclude<CharacterCardField, 'firstName'>, string | null> & {
  /** What the reader may change in the current state of the card */
  editableFields: CharacterCardField[];
  firstName: string;
  id: string;
  /** Why the card was last rejected; stays until the same stage is approved */
  rejectionReason: string | null;
  role: RoleKey;
  status: CharacterStatus;
};

/** Name of the multipart field with an uploaded avatar */
export const CHARACTER_AVATAR_FILE_FIELD = 'avatarFile';

export type CharacterName = Pick<CharacterSummary, 'firstName' | 'id' | 'role'> & {
  /** The name may already belong to another character */
  isDeleted: boolean;
  lastName: string | null;
};

export const characterSearchSchema = z.object({
  search: lineSchema.pipe(
    z.string().min(1, 'Podaj imię postaci.').max(100, 'Szukany tekst jest za długi.'),
  ),
});

export type CharacterSearchQuery = z.infer<typeof characterSearchSchema>;

export const characterNamesSchema = z.object({
  /** Separated with commas, like in `[dla=…]` */
  ids: z
    .string()
    .transform((value) => value.split(','))
    .pipe(z.array(z.uuid()).max(AUDIENCE_MAX_SIZE)),
});

export type CharacterNamesQuery = z.infer<typeof characterNamesSchema>;
