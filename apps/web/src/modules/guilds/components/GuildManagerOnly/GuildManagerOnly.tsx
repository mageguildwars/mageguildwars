'use client';

import type { ReactNode } from 'react';

import { useCurrentUser } from 'common/api';
import { useIsHydrated } from 'common/hooks';

type GuildManagerOnlyProps = { children: ReactNode };

export function GuildManagerOnly({ children }: GuildManagerOnlyProps) {
  const isHydrated = useIsHydrated();
  const { data: user } = useCurrentUser();

  // The header may have cached the account before this boundary hydrates
  if (!isHydrated || user === undefined) {
    return null;
  }

  return user?.permissions.includes('guild.manage') ? (
    children
  ) : (
    <p className="text-muted-foreground">Gildie zakłada i edytuje Administrator.</p>
  );
}
