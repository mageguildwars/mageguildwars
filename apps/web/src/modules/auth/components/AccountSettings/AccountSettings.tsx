'use client';

import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';

import { useCurrentUser } from 'common/api';
import { PanelSection, RestrictionList } from 'common/components';

import { ChangeEmailForm } from '../ChangeEmailForm';
import { ChangeLoginForm } from '../ChangeLoginForm';
import { ChangePasswordForm } from '../ChangePasswordForm';
import { TextLink } from '../TextLink';

type AccountSettingsProps = { characterList: ReactNode };

export function AccountSettings({ characterList }: AccountSettingsProps) {
  const router = useRouter();
  const { data: user } = useCurrentUser();

  const isLocal = user?.authProvider === 'local';
  const canEditBasics = user?.permissions.includes('profile.edit.basic.own');
  const canChangePassword = isLocal && user.permissions.includes('profile.password.change.own');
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
      <PanelSection title="Postacie">
        {characterList}
        {canViewProfile && (
          <TextLink href={`/profiles/${user.id}`}>Zobacz profil, który widzą inni</TextLink>
        )}
      </PanelSection>
      {user.restrictions.length > 0 && (
        <PanelSection title="Blokady">
          <p className="text-sm text-muted-foreground">
            Tych rzeczy nie możesz teraz robić żadną swoją postacią.
          </p>
          <RestrictionList restrictions={user.restrictions} />
        </PanelSection>
      )}
      {isLocal && (
        <PanelSection title="Login">
          {canEditBasics ? <ChangeLoginForm login={user.login ?? ''} /> : <p>{user.login}</p>}
        </PanelSection>
      )}
      <PanelSection title="E-mail">
        <p className="break-all">{user.email}</p>
        {!isLocal && (
          <p className="text-sm text-muted-foreground">
            Logujesz się przez Google, więc konto nie ma loginu ani hasła, a e-mail jest taki jak w
            Google.
          </p>
        )}
        {isLocal && canEditBasics && <ChangeEmailForm pendingEmail={user.pendingEmail} />}
      </PanelSection>
      {canChangePassword && (
        <PanelSection title="Hasło">
          <ChangePasswordForm />
        </PanelSection>
      )}
      <PanelSection title="Usunięcie konta">
        <p className="text-sm text-muted-foreground">
          Konto usuwa Administrator na Twoją prośbę. Napisz do Administracji z adresu przypisanego
          do konta.
        </p>
      </PanelSection>
    </>
  );
}
