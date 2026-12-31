import type { ChangeLoginInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { getAccountPath } from './paths';
import { useModerationMutation } from './useModerationMutation';

export const useEditLogin = (userId: string) =>
  useModerationMutation((input: ChangeLoginInput) =>
    api.put<void>(`${getAccountPath(userId)}/login`, { body: input }),
  );
