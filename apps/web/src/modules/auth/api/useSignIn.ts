import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { SignInInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

export const useSignIn = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SignInInput) => api.post<void>('/auth/login', { body: input }),
    // Everything fetched as a guest may look different now
    onSuccess: () => queryClient.invalidateQueries(),
  });
};
