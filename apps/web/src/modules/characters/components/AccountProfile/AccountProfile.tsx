'use client';

import Link from 'next/link';
import { use } from 'react';

import { getErrorMessage, useCurrentUser } from 'common/api';
import { buttonVariants } from 'common/components';
import { useIsHydrated } from 'common/hooks';

import { useAccountProfile } from '../../api';
import { CharacterList } from '../CharacterList';

type AccountProfileProps = { params: Promise<{ userId: string }> };

export function AccountProfile({ params }: AccountProfileProps) {
  const { userId } = use(params);
  const isHydrated = useIsHydrated();
  const { data: user } = useCurrentUser();
  const canView = user?.permissions.includes('profile.view') ?? false;
  const { data: profile, error } = useAccountProfile(userId, { enabled: canView });

  // The header may have cached the account before this boundary hydrates
  if (!isHydrated) {
    return null;
  }

  if (user === null) {
    return (
      <>
        <p className="text-muted-foreground">Profile graczy są dla zalogowanych.</p>
        <Link href="/login" className={buttonVariants({ className: 'h-10 self-start' })}>
          Zaloguj się
        </Link>
      </>
    );
  }

  if (user && !canView) {
    return (
      <p className="text-muted-foreground">
        {user.activeCharacter
          ? 'Nie masz dostępu do profili graczy.'
          : 'Profile graczy zobaczysz po utworzeniu postaci.'}
      </p>
    );
  }

  if (error) {
    return <p className="text-muted-foreground">{getErrorMessage(error)}</p>;
  }

  if (profile?.characters.length === 0) {
    return <p className="text-muted-foreground">Ten gracz nie ma zatwierdzonych postaci.</p>;
  }

  return profile && <CharacterList characters={profile.characters} />;
}
