import { Suspense } from 'react';

import { EditCard } from '../../components';

type EditCardPageProps = { params: Promise<{ characterId: string }> };

export function EditCardPage({ params }: EditCardPageProps) {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-10">
      <p className="font-mono text-xs text-accent-text">KARTA POSTACI</p>
      <Suspense>
        <EditCard params={params} />
      </Suspense>
    </main>
  );
}
