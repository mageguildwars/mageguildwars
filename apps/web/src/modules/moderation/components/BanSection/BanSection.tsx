'use client';

import type { AccountDetails } from '@mageguildwars/contracts';
import { getErrorMessage } from 'common/api';
import { Button, FormAlert, PanelSection } from 'common/components';
import { formatDate } from 'common/utils';

import { useLiftBan } from '../../api';
import { BanDialog } from '../BanDialog';

type BanSectionProps = { account: AccountDetails };

export function BanSection({ account: { ban, id } }: BanSectionProps) {
  const liftBan = useLiftBan(id);

  return (
    <PanelSection title="Ban">
      {liftBan.error && <FormAlert>{getErrorMessage(liftBan.error)}</FormAlert>}
      {ban ? (
        <>
          <div>
            <p className="font-mono text-xs text-muted-foreground">
              ZBANOWANE · {formatDate(ban.bannedAt)}
            </p>
            <p className="break-words">{ban.reason}</p>
          </div>
          <Button
            className="self-start"
            disabled={liftBan.isPending}
            onClick={() => liftBan.mutate()}
            variant="outline"
          >
            Zdejmij ban
          </Button>
        </>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">Konto nie jest zbanowane.</p>
          <BanDialog accountId={id} />
        </>
      )}
    </PanelSection>
  );
}
