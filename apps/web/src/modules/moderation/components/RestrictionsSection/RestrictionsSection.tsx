'use client';

import { type AccountDetails, RESTRICTABLE_PERMISSIONS } from '@mageguildwars/contracts';
import { getErrorMessage } from 'common/api';
import { Button, FormAlert, PanelSection, RestrictionList } from 'common/components';

import { useLiftRestriction } from '../../api';
import { RestrictionForm } from '../RestrictionForm';

type RestrictionsSectionProps = { account: AccountDetails };

export function RestrictionsSection({ account: { id, restrictions } }: RestrictionsSectionProps) {
  const liftRestriction = useLiftRestriction(id);

  const available = RESTRICTABLE_PERMISSIONS.filter(
    (key) => !restrictions.some(({ permission }) => permission === key),
  );

  return (
    <PanelSection title="Blokady">
      <p className="text-sm text-muted-foreground">
        Blokada odbiera jedno uprawnienie wszystkim postaciom konta.
      </p>
      {liftRestriction.error && <FormAlert>{getErrorMessage(liftRestriction.error)}</FormAlert>}
      {restrictions.length > 0 && (
        <RestrictionList
          renderAction={({ permission }) => (
            <Button
              disabled={liftRestriction.isPending}
              onClick={() => liftRestriction.mutate(permission)}
              variant="outline"
            >
              Zdejmij
            </Button>
          )}
          restrictions={restrictions}
        />
      )}
      <RestrictionForm accountId={id} permissions={available} />
    </PanelSection>
  );
}
