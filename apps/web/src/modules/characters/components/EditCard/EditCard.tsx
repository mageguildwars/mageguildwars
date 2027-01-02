'use client';

import Link from 'next/link';
import { use } from 'react';

import { getErrorMessage, useCurrentUser } from 'common/api';
import { buttonVariants } from 'common/components';
import { cn } from 'common/utils';

import { useCharacterSource } from '../../api';
import { CardForm } from '../CardForm';

type EditCardProps = { params: Promise<{ characterId: string }> };

export function EditCard({ params }: EditCardProps) {
  const { characterId } = use(params);
  const { data: user } = useCurrentUser();
  const readerId = user?.activeCharacter?.id;
  const { data: character, error } = useCharacterSource(characterId, readerId);

  if (!character) {
    return (
      error && (
        <>
          <p className="text-muted-foreground">{getErrorMessage(error)}</p>
          {readerId === characterId && (
            <Link
              href={`/characters/${characterId}`}
              className={cn(buttonVariants({ variant: 'outline' }), 'self-start')}
            >
              Zobacz kartę
            </Link>
          )}
        </>
      )
    );
  }

  // The key starts the form anew for another card, and for another reader with other rights
  return <CardForm key={`${character.id}:${readerId}`} character={character} />;
}
