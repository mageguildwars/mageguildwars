import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from 'common/api';

import { getSubmissionPath } from './paths';

export const useSubmitCard = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.put<void>(getSubmissionPath(id)),
    // The state of the card decides who sees and edits it
    onSuccess: () => queryClient.invalidateQueries(),
  });
};
