import type { RestrictionInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { getAccountPath } from './paths';
import { useModerationMutation } from './useModerationMutation';

export const useRestrictAccount = (userId: string) =>
  useModerationMutation(({ permission, reason }: RestrictionInput) =>
    api.put<void>(`${getAccountPath(userId)}/restrictions/${permission}`, { body: { reason } }),
  );
