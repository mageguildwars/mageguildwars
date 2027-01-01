'use client';

import { useRouter } from 'next/navigation';
import { use } from 'react';

import { useCharacterCard, useCurrentUser } from 'common/api';
import { PanelSection } from 'common/components';
import { useIsHydrated } from 'common/hooks';

import { DeleteCharacterDialog } from '../DeleteCharacterDialog';

type CharacterDeletionProps = { params: Promise<{ characterId: string }> };

/** Also reaches characters of deleted accounts, which have no profile to open */
export function CharacterDeletion({ params }: CharacterDeletionProps) {
  const { characterId } = use(params);
  const router = useRouter();
  const isHydrated = useIsHydrated();
  const { data: user } = useCurrentUser();
  const { data: card, error } = useCharacterCard(characterId);

  const canDelete =
    user?.permissions.includes('character.delete') && user.activeCharacter?.id !== characterId;

  // The card may already be cached before this boundary hydrates
  if (!isHydrated || !canDelete || error || !card) {
    return null;
  }

  return (
    <PanelSection title="Usunięcie postaci">
      <p className="text-sm text-muted-foreground">Karta zniknie, a posty postaci zostaną.</p>
      <div>
        <DeleteCharacterDialog character={card} onDeleted={() => router.replace('/')} />
      </div>
    </PanelSection>
  );
}
