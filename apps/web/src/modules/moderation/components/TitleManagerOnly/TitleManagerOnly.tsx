'use client';

import type { ReactNode } from 'react';

import { useCurrentUser } from 'common/api';
import { useIsHydrated } from 'common/hooks';

type TitleManagerOnlyProps = { children: ReactNode };

export function TitleManagerOnly({ children }: TitleManagerOnlyProps) {
  const isHydrated = useIsHydrated();
  const { data: user } = useCurrentUser();

  // The header may have cached the account before this boundary hydrates
  if (!isHydrated || user === undefined) {
    return null;
  }

  return user?.permissions.includes('title.manage') ? (
    children
  ) : (
    <p className="text-muted-foreground">Tytułami zarządza Administrator.</p>
  );
}
