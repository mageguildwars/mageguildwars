'use client';

import type { ReactNode } from 'react';

import { useCurrentUser } from 'common/api';

import { BannedScreen } from '../BannedScreen';

type BanGateProps = { children: ReactNode };

/** Replaces the whole site for a banned account; the API refuses its requests independently */
export function BanGate({ children }: BanGateProps) {
  const { data: user } = useCurrentUser();

  return user?.ban ? <BannedScreen ban={user.ban} /> : children;
}
