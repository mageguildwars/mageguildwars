'use client';

import { ChevronDownIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { ROLE_NAMES } from '@mageguildwars/contracts';
import { useCurrentUser } from 'common/api';
import {
  Button,
  buttonVariants,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'common/components';
import { getOwnCardPath } from 'common/utils';

import { useSignOut } from '../../api';
import { PendingCardsItem } from '../PendingCardsItem';

type AccountMenuProps = { characterSwitcher: ReactNode };

export function AccountMenu({ characterSwitcher }: AccountMenuProps) {
  const { data: user } = useCurrentUser();
  const signOut = useSignOut();

  if (user === undefined) {
    return null;
  }

  if (user === null) {
    return (
      <nav className="flex items-center gap-2">
        <Link href="/login" className={buttonVariants({ variant: 'ghost' })}>
          Zaloguj się
        </Link>
        <Link href="/register" className={buttonVariants()}>
          Załóż konto
        </Link>
      </nav>
    );
  }

  const { activeCharacter } = user;
  const canModerateAccounts = user.permissions.includes('profile.edit.basic.other');

  return (
    <div className="flex items-center gap-2">
      {!activeCharacter && (
        <Link href="/create-character" className={buttonVariants()}>
          Utwórz postać
        </Link>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button className="h-10" variant="ghost" />}>
          <span className="flex max-w-40 flex-col items-start leading-tight sm:max-w-64">
            <span className="max-w-full truncate">
              {activeCharacter?.firstName ?? 'Twoje konto'}
            </span>
            <span className="font-mono text-[0.65rem] text-muted-foreground uppercase">
              {activeCharacter ? ROLE_NAMES[activeCharacter.role] : 'Bez postaci'}
            </span>
          </span>
          <ChevronDownIcon aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          {activeCharacter && (
            <>
              {characterSwitcher}
              <DropdownMenuSeparator />
            </>
          )}
          {activeCharacter && (
            <DropdownMenuItem render={<Link href={getOwnCardPath(activeCharacter)} />}>
              Karta postaci
            </DropdownMenuItem>
          )}
          {user.permissions.includes('character.approve') && <PendingCardsItem />}
          {canModerateAccounts && (
            <DropdownMenuItem render={<Link href="/moderation/accounts" />}>Konta</DropdownMenuItem>
          )}
          {user.permissions.includes('title.manage') && (
            <DropdownMenuItem render={<Link href="/moderation/titles" />}>Tytuły</DropdownMenuItem>
          )}
          <DropdownMenuItem render={<Link href="/account" />}>Ustawienia konta</DropdownMenuItem>
          <DropdownMenuItem disabled={signOut.isPending} onClick={() => signOut.mutate()}>
            Wyloguj
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
