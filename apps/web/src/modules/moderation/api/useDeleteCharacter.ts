import { hashKey, useMutation, useQueryClient } from '@tanstack/react-query';

import { api, characterCardKeys } from 'common/api';

export const useDeleteCharacter = (characterId: string) => {
  const queryClient = useQueryClient();
  const queryKey = characterCardKeys.detail(characterId);

  return useMutation({
    mutationFn: () => api.delete<void>(`/characters/${encodeURIComponent(characterId)}`),
    onSuccess: async () => {
      // The card is gone: a screen that still shows it is about to be left, so only the rest is refetched
      await queryClient.invalidateQueries({ queryKey, refetchType: 'none' });
      await queryClient.invalidateQueries({
        predicate: ({ queryHash }) => queryHash !== hashKey(queryKey),
      });
    },
  });
};
