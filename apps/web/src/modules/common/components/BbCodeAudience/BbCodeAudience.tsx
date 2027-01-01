import { type CharacterName, ROLE_NAMES } from '@mageguildwars/contracts';
import { cn, getFullName } from 'common/utils';

import { CharacterNames } from '../CharacterNames';

type BbCodeAudienceProps = {
  activeIndex: number;
  /** Characters already named in the tag */
  ids: string[];
  /** Options are `<listId>-<index>`, so that the text field can point at the active one */
  listId: string;
  onPick: (id: string) => void;
  /** Name being typed; empty when nothing is being searched */
  query: string;
  /** `undefined` until the answer arrives */
  suggestions: CharacterName[] | undefined;
};

/** Shown under the text while the cursor is in `[dla=…]`, where the text itself has only ids */
export function BbCodeAudience({
  activeIndex,
  ids,
  listId,
  onPick,
  query,
  suggestions,
}: BbCodeAudienceProps) {
  return (
    <div className="flex flex-col gap-1.5 border-t p-2 text-sm">
      {ids.length > 0 && (
        <p>
          Widzą: <CharacterNames ids={ids} />
        </p>
      )}
      {!query && (
        <p className="text-xs text-muted-foreground">
          {ids.length > 0
            ? 'Wpisz @ i imię, żeby dodać kolejną postać.'
            : 'Wpisz @ i imię postaci, a potem wybierz ją z listy.'}
        </p>
      )}
      {suggestions?.length === 0 && (
        <p className="text-xs text-muted-foreground" role="status">
          Nie ma zatwierdzonej postaci o takim imieniu.
        </p>
      )}
      {suggestions !== undefined && suggestions.length > 0 && (
        <div
          id={listId}
          aria-label="Pasujące postacie"
          className="flex max-h-52 flex-col overflow-y-auto"
          role="listbox"
        >
          {suggestions.map((character, index) => (
            <button
              key={character.id}
              id={`${listId}-${index}`}
              aria-selected={index === activeIndex}
              className={cn(
                'flex min-h-10 items-center justify-between gap-3 rounded-md px-2 text-left hover:bg-accent',
                index === activeIndex && 'bg-accent',
              )}
              onClick={() => onPick(character.id)}
              // Keeps the cursor in the text
              onMouseDown={(event) => event.preventDefault()}
              role="option"
              tabIndex={-1}
              type="button"
            >
              <span className="min-w-0 wrap-anywhere">{getFullName(character)}</span>
              <span className="font-mono text-xs text-muted-foreground uppercase">
                {ROLE_NAMES[character.role]}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
