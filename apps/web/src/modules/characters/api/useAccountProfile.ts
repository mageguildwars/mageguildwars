import { useQuery } from '@tanstack/react-query';

import type { AccountProfile } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { characterKeys } from './keys';

type AccountProfileOptions = { enabled: boolean };

export const useAccountProfile = (userId: string, { enabled }: AccountProfileOptions) =>
  useQuery({
    enabled,
    queryFn: ({ signal }) =>
      api.get<AccountProfile>(`/users/${encodeURIComponent(userId)}`, { signal }),
    queryKey: characterKeys.profile(userId),
  });
