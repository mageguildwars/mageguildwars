import { CHARACTER_BASIC_FIELDS, type CharacterCardField } from '@mageguildwars/contracts';

export type CardStep = {
  fields: readonly CharacterCardField[];
  id: 'basics' | 'portrait' | 'texts';
  label: string;
};

const STEPS: CardStep[] = [
  { fields: CHARACTER_BASIC_FIELDS, id: 'basics', label: 'Dane podstawowe' },
  { fields: ['avatar', 'signature'], id: 'portrait', label: 'Avatar i sygnatura' },
  {
    fields: ['appearance', 'personality', 'backstory', 'trivia'],
    id: 'texts',
    label: 'Opisy',
  },
];

/** Leaves out the steps with nothing to change */
export const listSteps = (editableFields: CharacterCardField[]): CardStep[] =>
  STEPS.filter(({ fields }) => fields.some((field) => editableFields.includes(field)));
