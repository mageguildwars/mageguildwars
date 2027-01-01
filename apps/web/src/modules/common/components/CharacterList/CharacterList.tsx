import Link from 'next/link';
import type { ReactNode } from 'react';

import { type CharacterSummary, ROLE_NAMES } from '@mageguildwars/contracts';

import { CharacterStatusBadge } from '../CharacterStatusBadge';

type CharacterListProps = {
  activeId?: string;
  characters: CharacterSummary[];
  /** Controls placed at the end of a row */
  renderAction?: (character: CharacterSummary) => ReactNode;
};

export function CharacterList({ activeId, characters, renderAction }: CharacterListProps) {
  return (
    <ul className="divide-y rounded-lg border">
      {characters.map((character) => {
        const { firstName, id, role, status } = character;

        return (
          <li
            key={id}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3"
          >
            <div className="min-w-0">
              <p className="font-medium break-words">
                {role === 'player' && status === 'approved' ? (
                  <Link href={`/characters/${id}`} className="underline-offset-4 hover:underline">
                    {firstName}
                  </Link>
                ) : (
                  firstName
                )}
              </p>
              <p className="font-mono text-xs text-muted-foreground uppercase">
                {ROLE_NAMES[role]}
                {id === activeId && ' · aktywna'}
              </p>
            </div>
            {/* Staff profiles have no card to approve */}
            {role === 'player' && <CharacterStatusBadge status={status} />}
            {renderAction?.(character)}
          </li>
        );
      })}
    </ul>
  );
}
