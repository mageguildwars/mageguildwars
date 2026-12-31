import type { PermissionKey } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { getAccountPath } from './paths';
import { useModerationMutation } from './useModerationMutation';

export const useLiftRestriction = (userId: string) =>
  useModerationMutation((permission: PermissionKey) =>
    api.delete<void>(`${getAccountPath(userId)}/restrictions/${permission}`),
  );
