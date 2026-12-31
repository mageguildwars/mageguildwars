import { useMutation } from '@tanstack/react-query';

import type { RegisterInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

export const useRegister = () =>
  useMutation({
    mutationFn: (input: RegisterInput) => api.post<void>('/auth/register', { body: input }),
  });
