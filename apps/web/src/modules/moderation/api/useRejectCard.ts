import type { CardRejectionInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { useModerationMutation } from './useModerationMutation';

export const useRejectCard = (characterId: string) =>
  useModerationMutation((input: CardRejectionInput) =>
    api.put<void>(`/characters/${encodeURIComponent(characterId)}/rejection`, { body: input }),
  );
