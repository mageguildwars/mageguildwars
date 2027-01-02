import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { SetActiveCharacterInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

type Options = {
  /** Called before the data is read again with the rights of the new character */
  onSwitch: (characterId: string) => void;
};

export const useSetActiveCharacter = ({ onSwitch }: Options) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SetActiveCharacterInput) =>
      api.put<void>('/users/me/active-character', { body: input }),
    // Permissions, and so the visibility of everything, depend on the active character
    onSuccess: (_, { characterId }) => {
      onSwitch(characterId);

      return queryClient.invalidateQueries();
    },
  });
};
