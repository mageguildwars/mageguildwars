import { type ReactNode, Suspense } from 'react';

import { CharacterSheet } from '../../components';

type CharacterPageProps = {
  /** Decision about a waiting card, shown below it */
  moderation: ReactNode;
  params: Promise<{ characterId: string }>;
};

export function CharacterPage({ moderation, params }: CharacterPageProps) {
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-10">
      <p className="font-mono text-xs text-accent-text">KARTA POSTACI</p>
      <Suspense>
        <CharacterSheet params={params} />
      </Suspense>
      <Suspense>{moderation}</Suspense>
    </main>
  );
}
