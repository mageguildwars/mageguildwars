import { useQuery } from '@tanstack/react-query';

import type { GuildSource } from '@mageguildwars/contracts';
import { api, guildKeys } from 'common/api';

export const useGuildSource = (id: string) =>
  useQuery({
    // The form copies the first answer it gets, so an old one must not wait in the cache
    gcTime: 0,
    queryFn: ({ signal }) =>
      api.get<GuildSource>(`/guilds/${encodeURIComponent(id)}/source`, { signal }),
    queryKey: guildKeys.source(id),
  });
