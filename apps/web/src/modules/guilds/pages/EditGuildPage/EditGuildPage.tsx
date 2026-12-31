import { Suspense } from 'react';

import { EditGuild, GuildManagerOnly } from '../../components';

type EditGuildPageProps = { params: Promise<{ guildId: string }> };

export function EditGuildPage({ params }: EditGuildPageProps) {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-10">
      <p className="font-mono text-xs text-accent-text">GILDIE</p>
      <h1 className="text-4xl font-bold tracking-tighter">Edycja gildii</h1>
      <Suspense>
        <GuildManagerOnly>
          <EditGuild params={params} />
        </GuildManagerOnly>
      </Suspense>
    </main>
  );
}
