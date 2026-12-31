'use client';

import { use } from 'react';

import { getErrorMessage, useCurrentUser } from 'common/api';
import { useIsHydrated } from 'common/hooks';

import { useAccountDetails } from '../../api';
import { BanSection } from '../BanSection';
import { CharactersSection } from '../CharactersSection';
import { DeleteAccountSection } from '../DeleteAccountSection';
import { RestrictionsSection } from '../RestrictionsSection';
import { SignInSection } from '../SignInSection';

type AccountModerationProps = { params: Promise<{ userId: string }> };

/** Staff tools on an account profile; the API checks the same rules on its own */
export function AccountModeration({ params }: AccountModerationProps) {
  const { userId } = use(params);
  const isHydrated = useIsHydrated();
  const { data: user } = useCurrentUser();

  const isOwn = user?.id === userId;
  // On the own account only staff profiles can be managed here; the rest is in its settings
  const canModerate =
    user?.permissions.includes(isOwn ? 'character.role.assign' : 'profile.edit.basic.other') ??
    false;

  const { data: account, error } = useAccountDetails(userId, { enabled: canModerate });

  // The header may have cached the account before this boundary hydrates
  if (!isHydrated || !canModerate || (!account && !error)) {
    return null;
  }

  return (
    <>
      <p className="mt-5 font-mono text-xs text-accent-text">MODERACJA</p>
      {account ? (
        <>
          <CharactersSection account={account} />
          {!isOwn && <SignInSection account={account} />}
          {!isOwn && user?.permissions.includes('user.ban') && <BanSection account={account} />}
          {!isOwn && user?.permissions.includes('user.restrict') && (
            <RestrictionsSection account={account} />
          )}
          {!isOwn && user?.permissions.includes('user.delete') && (
            <DeleteAccountSection accountId={account.id} />
          )}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">{getErrorMessage(error)}</p>
      )}
    </>
  );
}
