import { getBbCodeError, parseBbCode } from '@mageguildwars/contracts';

import { BbCode } from '../BbCode';
import { FormAlert } from '../FormAlert';

type BbCodePreviewProps = { hasAuthor: boolean; text: string };

/** The writer sees every fragment, also the hidden ones */
export function BbCodePreview({ hasAuthor, text }: BbCodePreviewProps) {
  const error = getBbCodeError(text, { hasAuthor });

  return (
    <div className="flex min-h-40 flex-col gap-3 p-3">
      {error && <FormAlert>{error}</FormAlert>}
      {text.trim() ? (
        <BbCode nodes={parseBbCode(text).nodes} />
      ) : (
        <p className="text-sm text-muted-foreground">Nie ma jeszcze czego pokazać.</p>
      )}
    </div>
  );
}
