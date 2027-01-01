import { api } from 'common/api';

import { getTitlePath } from './paths';
import { useModerationMutation } from './useModerationMutation';

export const useGiveTitle = (titleId: string) =>
  useModerationMutation((characterId: string) =>
    api.put<void>(`${getTitlePath(titleId)}/characters/${characterId}`),
  );
