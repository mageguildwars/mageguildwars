import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ConfirmEmailChangeInput } from '@mageguildwars/contracts';
import { api, currentUserKeys } from 'common/api';

export const useConfirmEmailChange = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ConfirmEmailChangeInput) =>
      api.post<void>('/auth/confirm-email-change', { body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: currentUserKeys.all }),
  });
};
