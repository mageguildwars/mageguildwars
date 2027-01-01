import { useMutation, useQueryClient } from '@tanstack/react-query';

import { CHARACTER_AVATAR_FILE_FIELD, type CharacterCardInput } from '@mageguildwars/contracts';
import { api, characterNameKeys, currentUserKeys } from 'common/api';

import { characterKeys } from './keys';

type CharacterFormData = { avatarFile: File | null; input: CharacterCardInput };

const toFormData = ({ avatarFile, input }: CharacterFormData) => {
  const form = new FormData();

  for (const [name, value] of Object.entries(input)) {
    form.set(name, value ?? '');
  }

  if (avatarFile) {
    form.set(CHARACTER_AVATAR_FILE_FIELD, avatarFile);
  }

  return form;
};

export const useSaveCharacter = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CharacterFormData) =>
      api.put<void>(`/characters/${encodeURIComponent(id)}`, { body: toFormData(data) }),
    // The name is also shown in the header and in the frames of hidden fragments
    onSuccess: () =>
      Promise.all(
        [characterKeys.all, characterNameKeys.all, currentUserKeys.all].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  });
};
