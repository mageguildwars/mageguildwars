import { z } from 'zod';

import { parseBbCode } from './parse.js';
import { listHiddenFragments } from './redact.js';

export const DESCRIPTION_MAX_LENGTH = 50_000;
export const SIGNATURE_MAX_LENGTH = 1_000;
/** How many characters one `[dla=…]` may name */
export const AUDIENCE_MAX_SIZE = 20;

type BbCodeSchemaOptions = {
  /** Without an author nobody could read `[hide]`, not even the person writing it */
  hasAuthor?: boolean;
  maxLength: number;
};

/** First mistake in the text, ready to be shown next to the field */
export const getBbCodeError = (text: string, { hasAuthor = true } = {}): string | null => {
  const { nodes, problems } = parseBbCode(text);
  const [problem] = problems;

  if (problem) {
    const line = text.replaceAll('\r\n', '\n').slice(0, problem.index).split('\n').length;

    return `Wiersz ${line}: ${problem.message}.`;
  }

  const fragments = listHiddenFragments(nodes);

  if (fragments.some(({ audience }) => audience.length > AUDIENCE_MAX_SIZE)) {
    return `Jeden znacznik [dla] może wskazywać najwyżej ${AUDIENCE_MAX_SIZE} postaci.`;
  }

  return !hasAuthor && fragments.some(({ tag }) => tag === 'hide')
    ? 'Ten tekst nie ma autora, więc nikt nie zobaczyłby treści [hide].'
    : null;
};

export const createBbCodeSchema = ({ hasAuthor, maxLength }: BbCodeSchemaOptions) =>
  z
    .string()
    // Forms sent as multipart use CRLF, which would count every line break twice
    .transform((value) => value.replaceAll('\r\n', '\n').trim())
    .pipe(
      z
        .string()
        .max(maxLength, `Tekst może mieć najwyżej ${maxLength.toLocaleString('pl-PL')} znaków.`)
        .superRefine((value, context) => {
          const message = value.length <= maxLength && getBbCodeError(value, { hasAuthor });

          if (message) {
            context.addIssue({ code: 'custom', message });
          }
        }),
    );
