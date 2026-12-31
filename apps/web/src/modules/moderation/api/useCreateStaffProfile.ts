import type { CharacterSummary, CreateStaffProfileInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { getAccountPath } from './paths';
import { useModerationMutation } from './useModerationMutation';

export const useCreateStaffProfile = (userId: string) =>
  useModerationMutation((input: CreateStaffProfileInput) =>
    api.post<CharacterSummary>(`${getAccountPath(userId)}/staff-profiles`, { body: input }),
  );
