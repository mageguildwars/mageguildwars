import { api } from 'common/api';

import { getAccountPath } from './paths';
import { useModerationMutation } from './useModerationMutation';

export const useLiftBan = (userId: string) =>
  useModerationMutation(() => api.delete<void>(`${getAccountPath(userId)}/ban`));
