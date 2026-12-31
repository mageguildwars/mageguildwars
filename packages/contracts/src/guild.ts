import { z } from 'zod';

import type { BbNode } from './bbcode/index.js';
import { createBbCodeSchema, DESCRIPTION_MAX_LENGTH } from './bbcode/index.js';
import { imageLinkSchema } from './image.js';

export const GUILD_EXCERPT_LENGTH = 200;

type GuildBase = {
  /** External link or a path of an uploaded file */
  crest: string;
  headquarters: string | null;
  id: string;
  name: string;
};

export type GuildSummary = GuildBase & {
  /** Beginning of the description, the same for every reader */
  excerpt: string;
};

/** What this reader may not see is already removed from the description */
export type GuildDetails = GuildBase & { description: BbNode[] };

/** For the edit form: the description as it was written */
export type GuildSource = GuildBase & { description: string };

const lineSchema = z
  .string()
  .transform((value) => value.normalize('NFC').trim().replace(/\s+/g, ' '));

export const guildSchema = z.object({
  /** Ignored when a file is sent with the form; empty keeps the current crest */
  crest: imageLinkSchema,
  description: createBbCodeSchema({ hasAuthor: false, maxLength: DESCRIPTION_MAX_LENGTH }).refine(
    (value) => value !== '',
    'Podaj opis gildii.',
  ),
  headquarters: lineSchema
    .pipe(z.string().max(60, 'Siedziba może mieć najwyżej 60 znaków.'))
    .transform((value) => value || null),
  name: lineSchema.pipe(
    z
      .string()
      .min(2, 'Nazwa musi mieć co najmniej 2 znaki.')
      .max(60, 'Nazwa może mieć najwyżej 60 znaków.'),
  ),
});

export type GuildInput = z.infer<typeof guildSchema>;

/** Name of the multipart field with an uploaded crest */
export const GUILD_CREST_FILE_FIELD = 'crestFile';
