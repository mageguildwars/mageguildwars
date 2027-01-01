import { z } from 'zod';

/** One line of plain text: normalized, trimmed, with single spaces */
export const lineSchema = z
  .string()
  .transform((value) => value.normalize('NFC').trim().replace(/\s+/g, ' '));

export const createOptionalLineSchema = (maxLength: number, label: string) =>
  lineSchema
    .pipe(z.string().max(maxLength, `${label} może mieć najwyżej ${maxLength} znaków.`))
    .transform((value) => value || null);
