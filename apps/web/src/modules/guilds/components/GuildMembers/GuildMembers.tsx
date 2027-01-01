import Link from 'next/link';

import type { GuildMember } from '@mageguildwars/contracts';
import { UserImage } from 'common/components';
import { getFullName } from 'common/utils';

type GuildMembersProps = { members: GuildMember[] };

export function GuildMembers({ members }: GuildMembersProps) {
  return (
    <section className="flex flex-col gap-4 border-t pt-8">
      <h2 className="flex items-baseline gap-3 text-2xl font-bold tracking-tight">
        Członkowie
        <span className="font-mono text-xs font-normal text-accent-text">{members.length}</span>
      </h2>
      {members.length === 0 ? (
        <p className="text-muted-foreground">Ta gildia nie ma jeszcze członków.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {members.map((member) => (
            <li key={member.id}>
              <Link
                href={`/characters/${member.id}`}
                className="flex h-full items-center gap-4 rounded-lg border bg-card p-3 outline-none hover:border-accent-text focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {member.avatar && (
                  <UserImage
                    address={member.avatar}
                    alt=""
                    className="h-18 w-12 shrink-0 rounded border bg-muted object-cover"
                  />
                )}
                <span className="flex min-w-0 flex-col">
                  <span className="font-medium wrap-anywhere">{getFullName(member)}</span>
                  {member.guildTitle && (
                    <span className="text-sm wrap-anywhere text-muted-foreground">
                      {member.guildTitle}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
