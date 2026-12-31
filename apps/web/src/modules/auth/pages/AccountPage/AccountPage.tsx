import type { ReactNode } from 'react';

import { AccountSettings } from '../../components';

type AccountPageProps = { characterList: ReactNode };

export function AccountPage({ characterList }: AccountPageProps) {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-5 px-4 py-10">
      <p className="font-mono text-xs text-accent-text">KONTO</p>
      <h1 className="text-4xl font-bold tracking-tighter">Ustawienia konta</h1>
      <AccountSettings characterList={characterList} />
    </main>
  );
}
