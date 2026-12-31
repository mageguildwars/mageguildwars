import { api } from 'common/api';

import { getAccountPath } from './paths';
import { useModerationMutation } from './useModerationMutation';

export const useSendPasswordReset = (userId: string) =>
  useModerationMutation(() => api.post<void>(`${getAccountPath(userId)}/password-reset`));
