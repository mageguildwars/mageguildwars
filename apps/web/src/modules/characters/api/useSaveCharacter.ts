import { useMutation, useQueryClient } from '@tanstack/react-query';

import { CHARACTER_AVATAR_FILE_FIELD, type CharacterCardInput } from '@mageguildwars/contracts';
import { api, characterCardKeys, characterNameKeys, currentUserKeys, guildKeys } from 'common/api';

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
    // The name is also shown in the header, in the frames of hidden fragments and among guild members
    onSuccess: () =>
      Promise.all(
        [
          characterCardKeys.all,
          characterKeys.all,
          characterNameKeys.all,
          currentUserKeys.all,
          guildKeys.all,
        ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      ),
  });
};
