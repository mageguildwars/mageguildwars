import type { CharacterName } from '@mageguildwars/contracts';

export const getFullName = ({
  firstName,
  lastName,
}: Pick<CharacterName, 'firstName' | 'lastName'>): string =>
  lastName ? `${firstName} ${lastName}` : firstName;
