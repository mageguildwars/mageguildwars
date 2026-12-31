import { Suspense } from 'react';

import { AccountDirectory } from '../../components';

export function AccountsPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-10">
      <p className="font-mono text-xs text-accent-text">MODERACJA</p>
      <h1 className="text-4xl font-bold tracking-tighter">Konta</h1>
      <Suspense>
        <AccountDirectory />
      </Suspense>
    </main>
  );
}
