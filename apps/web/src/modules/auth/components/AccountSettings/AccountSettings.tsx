'use client';

import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';

import { useCurrentUser } from 'common/api';

import { AccountSection } from '../AccountSection';
import { ChangeEmailForm } from '../ChangeEmailForm';
import { ChangeLoginForm } from '../ChangeLoginForm';
import { ChangePasswordForm } from '../ChangePasswordForm';
import { TextLink } from '../TextLink';

type AccountSettingsProps = { characterList: ReactNode };

export function AccountSettings({ characterList }: AccountSettingsProps) {
  const router = useRouter();
  const { data: user } = useCurrentUser();

  const canEditBasics = user?.permissions.includes('profile.edit.basic.own');
  const canChangePassword = user?.permissions.includes('profile.password.change.own');
  const canViewProfile = user?.permissions.includes('profile.view');

  useEffect(() => {
    if (user === null) {
      router.replace('/login');
    }
  }, [router, user]);

  if (!user) {
    return null;
  }

  return (
    <>
      <AccountSection title="Postacie">
        {characterList}
        {canViewProfile && (
          <TextLink href={`/profiles/${user.id}`}>Zobacz profil, który widzą inni</TextLink>
        )}
      </AccountSection>
      <AccountSection title="Login">
        {canEditBasics ? <ChangeLoginForm login={user.login ?? ''} /> : <p>{user.login}</p>}
      </AccountSection>
      <AccountSection title="E-mail">
        <p className="break-all">{user.email}</p>
        {canEditBasics && <ChangeEmailForm pendingEmail={user.pendingEmail} />}
      </AccountSection>
      {canChangePassword && (
        <AccountSection title="Hasło">
          <ChangePasswordForm />
        </AccountSection>
      )}
      <AccountSection title="Usunięcie konta">
        <p className="text-sm text-muted-foreground">
          Konto usuwa Administrator na Twoją prośbę. Napisz do Administracji z adresu przypisanego
          do konta.
        </p>
      </AccountSection>
    </>
  );
}
