'use client';

import Link from 'next/link';
import { use } from 'react';

import { getErrorMessage, useCurrentUser } from 'common/api';
import { BbCode, buttonVariants } from 'common/components';
import { useIsHydrated } from 'common/hooks';
import { cn } from 'common/utils';

import { useGuild } from '../../api';
import { GuildCrest } from '../GuildCrest';
import { GuildMembers } from '../GuildMembers';

type GuildProfileProps = { params: Promise<{ guildId: string }> };

export function GuildProfile({ params }: GuildProfileProps) {
  const { guildId } = use(params);
  const isHydrated = useIsHydrated();
  const { data: user } = useCurrentUser();
  const { data: guild, error } = useGuild(guildId);
  const canManage = user?.permissions.includes('guild.manage') ?? false;

  // The guild may already be cached before this boundary hydrates
  if (!isHydrated) {
    return null;
  }

  if (!guild) {
    return error && <p className="text-muted-foreground">{getErrorMessage(error)}</p>;
  }

  const { crest, description, headquarters, members, name } = guild;

  return (
    <>
      <header className="flex flex-col gap-5 border-b pb-8 sm:flex-row sm:items-end sm:gap-8">
        <GuildCrest className="size-32 sm:size-40" crest={crest} name={name} />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {headquarters && (
            <p className="font-mono text-xs text-accent-text uppercase">Siedziba: {headquarters}</p>
          )}
          <h1 className="text-4xl font-bold tracking-tighter wrap-anywhere sm:text-6xl">{name}</h1>
        </div>
        {canManage && (
          <Link
            href={`/guilds/${guildId}/edit`}
            className={cn(buttonVariants({ variant: 'outline' }), 'h-10 self-start')}
          >
            Edytuj gildię
          </Link>
        )}
      </header>
      <BbCode nodes={description} />
      <GuildMembers members={members} />
    </>
  );
}
