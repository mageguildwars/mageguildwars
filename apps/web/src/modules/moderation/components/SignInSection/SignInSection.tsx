'use client';

import type { AccountDetails } from '@mageguildwars/contracts';
import { useCurrentUser } from 'common/api';
import { PanelSection } from 'common/components';
import { formatDate } from 'common/utils';

import { EditEmailForm } from '../EditEmailForm';
import { EditLoginForm } from '../EditLoginForm';
import { PasswordResetButton } from '../PasswordResetButton';

type SignInSectionProps = { account: AccountDetails };

export function SignInSection({ account }: SignInSectionProps) {
  const { data: user } = useCurrentUser();

  const isLocal = account.authProvider === 'local';
  const canEditEmail = isLocal && user?.permissions.includes('profile.edit.email.other');
  const canResetPassword =
    isLocal &&
    account.isEmailVerified &&
    user?.permissions.includes('profile.password.reset.other');

  return (
    <PanelSection title="Dane logowania">
      <div>
        <p className="font-medium break-all">{account.email}</p>
        <p className="font-mono text-xs text-muted-foreground">
          {account.isEmailVerified ? 'POTWIERDZONY' : 'NIEPOTWIERDZONY'} · konto od{' '}
          {formatDate(account.createdAt)}
        </p>
      </div>
      {isLocal ? (
        <EditLoginForm accountId={account.id} login={account.login ?? ''} />
      ) : (
        <p className="text-sm text-muted-foreground">
          To konto loguje się przez Google, więc jego danych nie można tu zmienić.
        </p>
      )}
      {canEditEmail && <EditEmailForm accountId={account.id} pendingEmail={account.pendingEmail} />}
      {canResetPassword && <PasswordResetButton accountId={account.id} />}
    </PanelSection>
  );
}
