import type { StoryApprovalInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { useModerationMutation } from './useModerationMutation';

export const useApproveStory = (characterId: string) =>
  useModerationMutation((input: StoryApprovalInput) =>
    api.put<void>(`/characters/${encodeURIComponent(characterId)}/story-approval`, { body: input }),
  );
