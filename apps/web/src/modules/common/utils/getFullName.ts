import type { CharacterName } from '@mageguildwars/contracts';

type NamedCharacter = Partial<Pick<CharacterName, 'isDeleted'>> &
  Pick<CharacterName, 'firstName' | 'lastName'>;

export const getFullName = ({ firstName, isDeleted, lastName }: NamedCharacter): string => {
  const name = lastName ? `${firstName} ${lastName}` : firstName;

  // Somebody else may use the same name by now
  return isDeleted ? `${name} (Gracz)` : name;
};
