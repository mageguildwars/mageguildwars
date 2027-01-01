import { useQuery } from '@tanstack/react-query';

import type { CharacterCard } from '@mageguildwars/contracts';

import { api } from './client';
import { characterCardKeys } from './keys';

export const useCharacterCard = (id: string) =>
  useQuery({
    queryFn: ({ signal }) =>
      api.get<CharacterCard>(`/characters/${encodeURIComponent(id)}/card`, { signal }),
    queryKey: characterCardKeys.detail(id),
  });
