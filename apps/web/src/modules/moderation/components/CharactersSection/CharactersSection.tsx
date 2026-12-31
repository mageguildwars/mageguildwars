'use client';

import type { AccountDetails, CharacterSummary } from '@mageguildwars/contracts';
import { useCurrentUser } from 'common/api';
import { CharacterList, PanelSection } from 'common/components';

import { StaffProfileForm } from '../StaffProfileForm';
import { StaffRoleForm } from '../StaffRoleForm';

type CharactersSectionProps = { account: AccountDetails };

export function CharactersSection({ account }: CharactersSectionProps) {
  const { data: user } = useCurrentUser();

  const canAssignRoles = user?.permissions.includes('character.role.assign');

  const renderAction = (character: CharacterSummary) =>
    canAssignRoles &&
    character.role !== 'player' &&
    character.id !== user?.activeCharacter?.id && (
      // The key brings the select back to the saved role once it changes
      <StaffRoleForm key={character.role} accountId={account.id} character={character} />
    );

  return (
    <PanelSection title="Wszystkie postacie">
      {account.characters.length > 0 ? (
        <CharacterList characters={account.characters} renderAction={renderAction} />
      ) : (
        <p className="text-sm text-muted-foreground">To konto nie ma jeszcze postaci.</p>
      )}
      {canAssignRoles && account.isEmailVerified && <StaffProfileForm accountId={account.id} />}
    </PanelSection>
  );
}
