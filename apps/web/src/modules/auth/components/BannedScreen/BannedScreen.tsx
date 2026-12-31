'use client';

import type { CurrentUser } from '@mageguildwars/contracts';
import { Button } from 'common/components';

import { useSignOut } from '../../api';
import { AuthHeading } from '../AuthHeading';

type BannedScreenProps = { ban: NonNullable<CurrentUser['ban']> };

const dateFormat = new Intl.DateTimeFormat('pl-PL', { dateStyle: 'long' });

export function BannedScreen({ ban }: BannedScreenProps) {
  const signOut = useSignOut();

  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center gap-5 px-4 py-10">
      <AuthHeading title="Konto zablokowane" />
      <div className="flex flex-col gap-2 rounded-lg border bg-card p-4">
        <p className="font-mono text-xs text-muted-foreground">
          POWÓD · {dateFormat.format(new Date(ban.bannedAt))}
        </p>
        <p>{ban.reason}</p>
      </div>
      <p className="text-sm text-muted-foreground">
        Jeśli uważasz, że to pomyłka, napisz do Administracji z adresu przypisanego do konta.
      </p>
      <Button
        className="h-10"
        disabled={signOut.isPending}
        onClick={() => signOut.mutate()}
        variant="outline"
      >
        Wyloguj
      </Button>
    </main>
  );
}
