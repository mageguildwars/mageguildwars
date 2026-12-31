import { useMutation, useQueryClient } from '@tanstack/react-query';

import { GUILD_CREST_FILE_FIELD, type GuildInput } from '@mageguildwars/contracts';
import { api, guildKeys } from 'common/api';

export type GuildFormData = { crestFile: File | null; input: GuildInput };

const toFormData = ({ crestFile, input }: GuildFormData) => {
  const form = new FormData();

  for (const [name, value] of Object.entries(input)) {
    form.set(name, value ?? '');
  }

  if (crestFile) {
    form.set(GUILD_CREST_FILE_FIELD, crestFile);
  }

  return form;
};

/** Creates a guild, or changes the one with the given id; resolves to its id */
export const useSaveGuild = (id?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: GuildFormData) => {
      const body = toFormData(data);

      if (id) {
        await api.put<void>(`/guilds/${encodeURIComponent(id)}`, { body });
        return id;
      }

      return (await api.post<{ id: string }>('/guilds', { body })).id;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: guildKeys.all }),
  });
};
