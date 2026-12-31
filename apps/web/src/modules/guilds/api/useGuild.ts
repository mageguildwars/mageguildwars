import { useQuery } from '@tanstack/react-query';

import type { GuildDetails } from '@mageguildwars/contracts';
import { api, guildKeys } from 'common/api';

export const useGuild = (id: string) =>
  useQuery({
    queryFn: ({ signal }) => api.get<GuildDetails>(`/guilds/${encodeURIComponent(id)}`, { signal }),
    queryKey: guildKeys.detail(id),
  });
