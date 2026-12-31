import { useMutation, useQueryClient } from '@tanstack/react-query';

export const useModerationMutation = <Input = void>(
  mutationFn: (input: Input) => Promise<unknown>,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    // The account also shows on the public profile and, when it is the own one, in the header
    onSuccess: () => queryClient.invalidateQueries(),
  });
};
