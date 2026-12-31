import { useQuery } from '@tanstack/react-query';

import type { AccountDetails } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { moderationKeys } from './keys';
import { getAccountPath } from './paths';

type AccountDetailsOptions = { enabled: boolean };

export const useAccountDetails = (userId: string, { enabled }: AccountDetailsOptions) =>
  useQuery({
    enabled,
    queryFn: ({ signal }) => api.get<AccountDetails>(getAccountPath(userId), { signal }),
    queryKey: moderationKeys.account(userId),
  });
