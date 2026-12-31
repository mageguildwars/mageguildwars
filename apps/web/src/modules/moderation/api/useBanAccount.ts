import type { ModerationReasonInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { getAccountPath } from './paths';
import { useModerationMutation } from './useModerationMutation';

export const useBanAccount = (userId: string) =>
  useModerationMutation((input: ModerationReasonInput) =>
    api.put<void>(`${getAccountPath(userId)}/ban`, { body: input }),
  );
