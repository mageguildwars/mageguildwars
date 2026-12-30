import { useMutation } from '@tanstack/react-query';

import type { VerifyEmailInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

export const useVerifyEmail = () =>
  useMutation({
    mutationFn: (input: VerifyEmailInput) => api.post<void>('/auth/verify-email', { body: input }),
  });
