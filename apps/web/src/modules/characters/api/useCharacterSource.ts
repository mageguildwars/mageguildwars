import { useQuery } from '@tanstack/react-query';

import type { CharacterSource } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { characterKeys } from './keys';

export const useCharacterSource = (id: string, readerId: string | undefined) =>
  useQuery({
    // The form copies the first answer it gets, so an old one must not wait in the cache
    gcTime: 0,
    queryFn: ({ signal }) =>
      api.get<CharacterSource>(`/characters/${encodeURIComponent(id)}/source`, { signal }),
    queryKey: characterKeys.source(id, readerId),
  });
