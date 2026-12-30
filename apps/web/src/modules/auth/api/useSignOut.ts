import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from 'common/api';

export const useSignOut = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.post<void>('/auth/logout'),
    // Reset instead of invalidate: private data must not stay on the screen
    onSuccess: () => queryClient.resetQueries(),
  });
};
