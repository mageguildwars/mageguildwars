import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from 'common/api';

import { getAccountPath } from './paths';

export const useDeleteAccount = (userId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.delete<void>(getAccountPath(userId)),
    // No refetch: the screen still shows the account that is gone, and is about to be left
    onSuccess: () => queryClient.invalidateQueries({ refetchType: 'none' }),
  });
};
