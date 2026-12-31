import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { AccountList, AccountListQuery } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { moderationKeys } from './keys';

type AccountsOptions = { enabled: boolean };

export const useAccounts = (query: AccountListQuery, { enabled }: AccountsOptions) =>
  useQuery({
    enabled,
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) => {
      const params = new URLSearchParams({ page: String(query.page), search: query.search });

      return api.get<AccountList>(`/moderation/accounts?${params}`, { signal });
    },
    queryKey: moderationKeys.accounts(query),
  });
