import type { CardApprovalInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { useModerationMutation } from './useModerationMutation';

export const useApproveCard = (characterId: string) =>
  useModerationMutation((input: CardApprovalInput) =>
    api.put<void>(`/characters/${encodeURIComponent(characterId)}/approval`, { body: input }),
  );
