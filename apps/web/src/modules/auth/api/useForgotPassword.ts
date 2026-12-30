import { useMutation } from '@tanstack/react-query';

import type { EmailRequestInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

export const useForgotPassword = () =>
  useMutation({
    mutationFn: (input: EmailRequestInput) =>
      api.post<void>('/auth/forgot-password', { body: input }),
  });
