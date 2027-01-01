import { useQuery } from '@tanstack/react-query';

import type { TitleSummary } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { moderationKeys } from './keys';

export const useTitles = () =>
  useQuery({
    queryFn: ({ signal }) => api.get<TitleSummary[]>('/titles', { signal }),
    queryKey: moderationKeys.titles(),
  });
