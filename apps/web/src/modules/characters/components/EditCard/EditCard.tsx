'use client';

import { use } from 'react';

import { getErrorMessage } from 'common/api';

import { useCharacterSource } from '../../api';
import { CardForm } from '../CardForm';

type EditCardProps = { params: Promise<{ characterId: string }> };

export function EditCard({ params }: EditCardProps) {
  const { characterId } = use(params);
  const { data: character, error } = useCharacterSource(characterId);

  if (!character) {
    return error && <p className="text-muted-foreground">{getErrorMessage(error)}</p>;
  }

  // The key starts the form anew for another character
  return <CardForm key={character.id} character={character} />;
}
