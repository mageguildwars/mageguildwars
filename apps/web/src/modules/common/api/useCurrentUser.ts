import { useQuery } from '@tanstack/react-query';

import type { CurrentUser } from '@mageguildwars/contracts';

import { api } from './client';
import { currentUserKeys } from './keys';

/** `data` is `null` for a guest and `undefined` until the answer arrives */
export const useCurrentUser = () =>
  useQuery({
    queryFn: async ({ signal }) =>
      (await api.get<{ user: CurrentUser | null }>('/auth/me', { signal })).user,
    queryKey: currentUserKeys.all,
  });
