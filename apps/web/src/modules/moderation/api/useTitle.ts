import { useQuery } from '@tanstack/react-query';

import type { TitleDetails } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { moderationKeys } from './keys';
import { getTitlePath } from './paths';

export const useTitle = (titleId: string) =>
  useQuery({
    // The form copies the first answer it gets, so an old one must not wait in the cache
    gcTime: 0,
    queryFn: ({ signal }) => api.get<TitleDetails>(getTitlePath(titleId), { signal }),
    queryKey: moderationKeys.title(titleId),
  });
