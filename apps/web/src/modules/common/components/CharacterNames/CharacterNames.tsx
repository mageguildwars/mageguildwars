'use client';

import { useCharacterNames } from 'common/api';
import { getFullName } from 'common/utils';

type CharacterNamesProps = { ids: string[] };

export function CharacterNames({ ids }: CharacterNamesProps) {
  const { data: names = [] } = useCharacterNames(ids);

  return names.map(getFullName).join(', ') || 'wybrane postacie';
}
