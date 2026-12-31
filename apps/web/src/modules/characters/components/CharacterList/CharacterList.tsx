import { type CharacterSummary, ROLE_NAMES } from '@mageguildwars/contracts';

import { CharacterStatusBadge } from '../CharacterStatusBadge';

type CharacterListProps = { activeId?: string; characters: CharacterSummary[] };

export function CharacterList({ activeId, characters }: CharacterListProps) {
  return (
    <ul className="divide-y rounded-lg border">
      {characters.map(({ firstName, id, role, status }) => (
        <li key={id} className="flex items-center justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <p className="font-medium break-words">{firstName}</p>
            <p className="font-mono text-xs text-muted-foreground uppercase">
              {ROLE_NAMES[role]}
              {id === activeId && ' · aktywna'}
            </p>
          </div>
          {/* Staff profiles have no card to approve */}
          {role === 'player' && <CharacterStatusBadge status={status} />}
        </li>
      ))}
    </ul>
  );
}
