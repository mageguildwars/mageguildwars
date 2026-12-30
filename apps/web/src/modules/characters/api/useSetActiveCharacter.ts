import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { SetActiveCharacterInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

export const useSetActiveCharacter = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SetActiveCharacterInput) =>
      api.put<void>('/users/me/active-character', { body: input }),
    // Permissions, and so the visibility of everything, depend on the active character
    onSuccess: () => queryClient.invalidateQueries(),
  });
};
