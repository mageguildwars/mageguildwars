import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from 'common/api';

import { getTitlePath } from './paths';

export const useDeleteTitle = (titleId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.delete<void>(getTitlePath(titleId)),
    // No refetch: the screen still shows the title that is gone, and is about to be left
    onSuccess: () => queryClient.invalidateQueries({ refetchType: 'none' }),
  });
};
