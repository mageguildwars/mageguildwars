import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { CharacterName } from '@mageguildwars/contracts';

import { api } from './client';
import { characterNameKeys } from './keys';

/** Names behind the ids in `[dla=…]`; those that cannot be shown are left out */
export const useCharacterNames = (ids: string[]) =>
  useQuery({
    enabled: ids.length > 0,
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) =>
      api.get<CharacterName[]>(`/characters/names?ids=${ids.join(',')}`, { signal }),
    queryKey: characterNameKeys.list(ids),
  });
