import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { CharacterSummary, CreateCharacterInput } from '@mageguildwars/contracts';
import { api, currentUserKeys } from 'common/api';

import { characterKeys } from './keys';

export const useCreateCharacter = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateCharacterInput) =>
      api.post<CharacterSummary>('/characters', { body: input }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: characterKeys.all }),
        queryClient.invalidateQueries({ queryKey: currentUserKeys.all }),
      ]),
  });
};
