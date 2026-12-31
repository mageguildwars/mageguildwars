import { z } from 'zod';

import { parseHttpUrl } from './bbcode/tags.js';

export const IMAGE_MAX_BYTES = 200 * 1024;

export const IMAGE_TOO_LARGE_MESSAGE = `Plik może mieć najwyżej ${IMAGE_MAX_BYTES / 1024} KB.`;

export const IMAGE_TYPES = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
} as const;

export type ImageExtension = keyof typeof IMAGE_TYPES;

export const IMAGE_TYPE_MESSAGE = 'Wybierz plik JPG, PNG lub WebP.';

export const FILES_PATH = '/files/';

const FILE_NAME = String.raw`[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(?:${Object.keys(IMAGE_TYPES).join('|')})`;

const UPLOADED_IMAGE = new RegExp(`^${FILES_PATH}(${FILE_NAME})$`);

/** File name behind a stored address, or `null` when the address is an external link */
export const getUploadedFileName = (address: string): string | null =>
  UPLOADED_IMAGE.exec(address)?.[1] ?? null;

/** An uploaded file belongs to one place, so its address cannot be reused as a link; empty means no link */
export const imageLinkSchema = z
  .string()
  .trim()
  .max(2000, 'Adres obrazka jest za długi.')
  .transform((value, context) => {
    if (!value) {
      return '';
    }

    const url = parseHttpUrl(value);

    if (!url) {
      context.addIssue({ code: 'custom', message: 'Podaj adres zaczynający się od http(s)://.' });
      return z.NEVER;
    }

    if (getUploadedFileName(new URL(url).pathname)) {
      context.addIssue({
        code: 'custom',
        message: 'To adres pliku wgranego w innym miejscu. Wgraj obrazek jeszcze raz.',
      });
      return z.NEVER;
    }

    return url;
  });
