import Link from 'next/link';
import { Suspense } from 'react';

import { GuildProfile } from '../../components';

type GuildPageProps = { params: Promise<{ guildId: string }> };

export function GuildPage({ params }: GuildPageProps) {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-10">
      <Link
        href="/guilds"
        className="self-start font-mono text-xs text-muted-foreground hover:text-foreground"
      >
        ← GILDIE
      </Link>
      <Suspense>
        <GuildProfile params={params} />
      </Suspense>
    </main>
  );
}
