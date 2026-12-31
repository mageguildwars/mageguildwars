import { useQuery } from '@tanstack/react-query';

import type { GuildSummary } from '@mageguildwars/contracts';

import { api } from './client';
import { guildKeys } from './keys';

export const useGuilds = () =>
  useQuery({
    queryFn: ({ signal }) => api.get<GuildSummary[]>('/guilds', { signal }),
    queryKey: guildKeys.list(),
  });
