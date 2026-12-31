'use client';

import Link from 'next/link';

import { getErrorMessage, useCurrentUser, useGuilds } from 'common/api';
import { buttonVariants } from 'common/components';

import { GuildCard } from '../GuildCard';

export function GuildDirectory() {
  const { data: user } = useCurrentUser();
  const { data: guilds, error } = useGuilds();
  const canManage = user?.permissions.includes('guild.manage') ?? false;

  return (
    <>
      {canManage && (
        <Link href="/guilds/new" className={buttonVariants({ className: 'h-10 self-start' })}>
          Nowa gildia
        </Link>
      )}
      {error && !guilds && <p className="text-muted-foreground">{getErrorMessage(error)}</p>}
      {guilds?.length === 0 && (
        <p className="text-muted-foreground">Nie ma jeszcze żadnej gildii.</p>
      )}
      {guilds && guilds.length > 0 && (
        <ul className="flex flex-col gap-4">
          {guilds.map((guild) => (
            <li key={guild.id}>
              <GuildCard guild={guild} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
