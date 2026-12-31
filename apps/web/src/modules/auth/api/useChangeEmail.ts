import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ChangeEmailInput } from '@mageguildwars/contracts';
import { api, currentUserKeys } from 'common/api';

export const useChangeEmail = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ChangeEmailInput) => api.put<void>('/users/me/email', { body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: currentUserKeys.all }),
  });
};
