import Link from 'next/link';

import type { GuildSummary } from '@mageguildwars/contracts';

import { GuildCrest } from '../GuildCrest';

type GuildCardProps = { guild: GuildSummary };

export function GuildCard({ guild }: GuildCardProps) {
  const { crest, excerpt, headquarters, id, name } = guild;

  return (
    <Link
      href={`/guilds/${id}`}
      className="flex gap-4 rounded-lg border bg-card p-4 outline-none hover:border-accent-text focus-visible:ring-3 focus-visible:ring-ring/50 sm:gap-6 sm:p-6"
    >
      <GuildCrest className="size-20 sm:size-28" crest={crest} name={name} />
      <span className="flex min-w-0 flex-col gap-1.5">
        {headquarters && (
          <span className="font-mono text-xs text-accent-text uppercase">{headquarters}</span>
        )}
        <span className="text-2xl font-bold tracking-tight wrap-anywhere">{name}</span>
        <span className="text-sm wrap-anywhere text-muted-foreground">{excerpt}</span>
      </span>
    </Link>
  );
}
