import { Suspense } from 'react';

import { AccountProfile } from '../../components';

type ProfilePageProps = { params: Promise<{ userId: string }> };

export function ProfilePage({ params }: ProfilePageProps) {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-5 px-4 py-10">
      <p className="font-mono text-xs text-accent-text">PROFIL GRACZA</p>
      <h1 className="text-4xl font-bold tracking-tighter">Postacie gracza</h1>
      <Suspense>
        <AccountProfile params={params} />
      </Suspense>
    </main>
  );
}
