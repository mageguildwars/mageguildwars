'use client';

import { useParams, useRouter } from 'next/navigation';

import { ROLE_NAMES } from '@mageguildwars/contracts';
import { useCurrentUser } from 'common/api';
import {
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from 'common/components';
import { getOwnCardPath } from 'common/utils';

import { useMyCharacters, useSetActiveCharacter } from '../../api';

/** Rendered inside an open dropdown menu */
export function CharacterSwitcher() {
  const router = useRouter();
  const { characterId: openCardId } = useParams<{ characterId?: string }>();
  const { data: user } = useCurrentUser();
  const { data: characters = [] } = useMyCharacters();
  const activeId = user?.activeCharacter?.id;
  const setActive = useSetActiveCharacter({
    onSwitch: (characterId) => {
      const character = characters.find(({ id }) => id === characterId);

      // The own card follows the character; a card of somebody else stays open
      if (character && openCardId === activeId) {
        router.replace(getOwnCardPath(character));
      }
    },
  });

  return (
    <DropdownMenuGroup>
      <DropdownMenuLabel>Aktywna postać</DropdownMenuLabel>
      <DropdownMenuRadioGroup
        onValueChange={(characterId: string) => setActive.mutate({ characterId })}
        value={activeId}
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
