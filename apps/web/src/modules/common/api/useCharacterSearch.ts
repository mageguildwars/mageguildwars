import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { CharacterName } from '@mageguildwars/contracts';

import { api } from './client';
import { characterNameKeys } from './keys';

const TYPING_PAUSE_MS = 200;

const wait = (signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, TYPING_PAUSE_MS);

    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason as Error);
    });
  });

/** Approved characters with a matching name; an empty text finds nothing */
export const useCharacterSearch = (search: string) =>
  useQuery({
    enabled: search !== '',
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }) => {
      // The next letter aborts this query, so only the last one reaches the API
      await wait(signal);

      return api.get<CharacterName[]>(`/characters?search=${encodeURIComponent(search)}`, {
        signal,
      });
    },
    queryKey: characterNameKeys.search(search),
  });
