import { useQuery } from '@tanstack/react-query';

import type { CharacterSummary } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { characterKeys } from './keys';

export const useMyCharacters = () =>
  useQuery({
    queryFn: ({ signal }) => api.get<CharacterSummary[]>('/characters/mine', { signal }),
    queryKey: characterKeys.mine(),
  });
