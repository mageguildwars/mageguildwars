import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ChangeLoginInput } from '@mageguildwars/contracts';
import { api, currentUserKeys } from 'common/api';

export const useChangeLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ChangeLoginInput) => api.put<void>('/users/me/login', { body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: currentUserKeys.all }),
  });
};
