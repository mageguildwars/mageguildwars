import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ChangePasswordInput } from '@mageguildwars/contracts';
import { api, currentUserKeys } from 'common/api';

export const useChangePassword = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ChangePasswordInput) =>
      api.put<void>('/users/me/password', { body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: currentUserKeys.all }),
  });
};
