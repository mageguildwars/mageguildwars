import type { ChangeStaffRoleInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { getAccountPath } from './paths';
import { useModerationMutation } from './useModerationMutation';

export const useChangeStaffRole = (userId: string, characterId: string) =>
  useModerationMutation((input: ChangeStaffRoleInput) =>
    api.put<void>(`${getAccountPath(userId)}/staff-profiles/${characterId}/role`, { body: input }),
  );
