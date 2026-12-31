import { useMutation } from '@tanstack/react-query';

import type { ResetPasswordInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

export const useResetPassword = () =>
  useMutation({
    mutationFn: (input: ResetPasswordInput) =>
      api.post<void>('/auth/reset-password', { body: input }),
  });
