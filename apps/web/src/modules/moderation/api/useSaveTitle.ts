import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { TitleInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { getTitlePath } from './paths';

/** Creates a title, or changes the one with the given id; resolves to its id */
export const useSaveTitle = (id?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: TitleInput) => {
      if (id) {
        await api.put<void>(getTitlePath(id), { body: input });
        return id;
      }

      return (await api.post<{ id: string }>('/titles', { body: input })).id;
    },
    // Titles also show on the cards of their holders
    onSuccess: () => queryClient.invalidateQueries(),
  });
};
