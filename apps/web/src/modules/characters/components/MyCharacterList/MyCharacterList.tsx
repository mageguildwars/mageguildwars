'use client';

import { getErrorMessage, useCurrentUser } from 'common/api';

import { useMyCharacters } from '../../api';
import { CharacterList } from '../CharacterList';

export function MyCharacterList() {
  const { data: user } = useCurrentUser();
  const { data: characters, error } = useMyCharacters();

  if (error) {
    return <p className="text-sm text-destructive">{getErrorMessage(error)}</p>;
  }

  if (characters?.length === 0) {
    return <p className="text-sm text-muted-foreground">Nie masz jeszcze żadnej postaci.</p>;
  }

  return (
    characters && <CharacterList activeId={user?.activeCharacter?.id} characters={characters} />
  );
}
