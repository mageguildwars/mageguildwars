'use client';

import Link from 'next/link';

import type { AccountDetails, CharacterSummary } from '@mageguildwars/contracts';
import { useCurrentUser } from 'common/api';
import { buttonVariants, CharacterList, PanelSection } from 'common/components';
import { cn } from 'common/utils';

import { DeleteCharacterDialog } from '../DeleteCharacterDialog';
import { StaffProfileForm } from '../StaffProfileForm';
import { StaffRoleForm } from '../StaffRoleForm';

type CharactersSectionProps = { account: AccountDetails };

export function CharactersSection({ account }: CharactersSectionProps) {
  const { data: user } = useCurrentUser();

  const canAssignRoles = user?.permissions.includes('character.role.assign');

  const canEditCards = user?.permissions.includes('character.edit.history.other');

  // The API decides on its own; this only hides links that lead nowhere
  const renderAction = (character: CharacterSummary) => {
    if (character.id === user?.activeCharacter?.id) {
      return null;
    }

    const isPlayer = character.role === 'player';
    const canEdit = canEditCards && (isPlayer ? character.status !== 'draft' : canAssignRoles);

    const isReviewable =
      isPlayer && (character.status === 'pending' || character.status === 'rejected');

    return (
      <>
        {isReviewable && user?.permissions.includes('character.view.other.draft') && (
          <Link
            href={`/characters/${character.id}`}
            className={cn(buttonVariants({ variant: 'outline' }))}
          >
            Zobacz
          </Link>
        )}
        {canEdit && (
          <Link
            href={`/characters/${character.id}/edit`}
            className={cn(buttonVariants({ variant: 'outline' }))}
          >
            Edytuj
          </Link>
        )}
        {!isPlayer && canAssignRoles && (
          // The key brings the select back to the saved role once it changes
          <StaffRoleForm key={character.role} accountId={account.id} character={character} />
        )}
        {user?.permissions.includes('character.delete') && (
          <DeleteCharacterDialog character={character} />
        )}
      </>
    );
  };

  return (
    <PanelSection title="Wszystkie postacie">
      {account.characters.length > 0 ? (
        <CharacterList characters={account.characters} renderAction={renderAction} />
      ) : (
        <p className="text-sm text-muted-foreground">To konto nie ma żadnej postaci.</p>
      )}
      {canAssignRoles && account.isEmailVerified && <StaffProfileForm accountId={account.id} />}
    </PanelSection>
  );
}
