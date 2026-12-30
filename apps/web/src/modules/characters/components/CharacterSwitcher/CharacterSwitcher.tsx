'use client';

import { ROLE_NAMES } from '@mageguildwars/contracts';
import { useCurrentUser } from 'common/api';
import {
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from 'common/components';

import { useMyCharacters, useSetActiveCharacter } from '../../api';

/** Rendered inside an open dropdown menu */
export function CharacterSwitcher() {
  const { data: user } = useCurrentUser();
  const { data: characters = [] } = useMyCharacters();
  const setActive = useSetActiveCharacter();

  return (
    <DropdownMenuGroup>
      <DropdownMenuLabel>Aktywna postać</DropdownMenuLabel>
      <DropdownMenuRadioGroup
        onValueChange={(characterId: string) => setActive.mutate({ characterId })}
        value={user?.activeCharacter?.id}
      >
        {characters.map(({ firstName, id, role }) => (
          <DropdownMenuRadioItem key={id} disabled={setActive.isPending} value={id}>
            <span className="flex flex-col">
              {firstName}
              <span className="text-xs text-muted-foreground">{ROLE_NAMES[role]}</span>
            </span>
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </DropdownMenuGroup>
  );
}
