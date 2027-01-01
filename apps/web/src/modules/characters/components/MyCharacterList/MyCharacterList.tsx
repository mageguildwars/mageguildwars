'use client';

import Link from 'next/link';

import { getErrorMessage, useCurrentUser } from 'common/api';
import { buttonVariants, CharacterList } from 'common/components';

import { useMyCharacters } from '../../api';

export function MyCharacterList() {
  const { data: user } = useCurrentUser();
  const { data: characters, error } = useMyCharacters();
  const activeId = user?.activeCharacter?.id;

  if (error) {
    return <p className="text-sm text-destructive">{getErrorMessage(error)}</p>;
  }

  if (characters?.length === 0) {
    return <p className="text-sm text-muted-foreground">Nie masz jeszcze żadnej postaci.</p>;
  }

  return (
    characters && (
      <CharacterList
        activeId={activeId}
        characters={characters}
        renderAction={({ id, status }) =>
          // Only the active character may be edited by its owner, and not while the card waits
          id === activeId &&
          status !== 'pending' && (
            <Link
              href={`/characters/${id}/edit`}
              className={buttonVariants({ variant: 'outline' })}
            >
              Edytuj
            </Link>
          )
        }
      />
    )
  );
}
