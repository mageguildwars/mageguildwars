import type { EmailRequestInput } from '@mageguildwars/contracts';
import { api } from 'common/api';

import { getAccountPath } from './paths';
import { useModerationMutation } from './useModerationMutation';

export const useEditEmail = (userId: string) =>
  useModerationMutation((input: EmailRequestInput) =>
    api.put<void>(`${getAccountPath(userId)}/email`, { body: input }),
  );
