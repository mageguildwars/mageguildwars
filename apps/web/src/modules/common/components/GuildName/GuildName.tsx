'use client';

import { useGuilds } from 'common/api';

type GuildNameProps = { id: string };

export function GuildName({ id }: GuildNameProps) {
  const { data: guilds } = useGuilds();

  return guilds?.find((guild) => guild.id === id)?.name;
}
