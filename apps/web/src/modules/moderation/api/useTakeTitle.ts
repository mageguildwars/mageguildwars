import { api } from 'common/api';

import { getTitlePath } from './paths';
import { useModerationMutation } from './useModerationMutation';

export const useTakeTitle = (titleId: string) =>
  useModerationMutation((characterId: string) =>
    api.delete<void>(`${getTitlePath(titleId)}/characters/${characterId}`),
  );
