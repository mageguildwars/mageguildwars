import { useQuery } from '@tanstack/react-query';

import type { PendingCard } from '@mageguildwars/contracts';

import { api } from './client';
import { characterCardKeys } from './keys';

type PendingCardsOptions = { enabled: boolean };

/** Cards that wait for a decision; only for those who may approve them */
export const usePendingCards = ({ enabled }: PendingCardsOptions) =>
  useQuery({
    enabled,
    queryFn: ({ signal }) => api.get<PendingCard[]>('/characters/pending', { signal }),
    queryKey: characterCardKeys.pending(),
  });
