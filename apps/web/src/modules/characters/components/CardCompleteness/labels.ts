import type { REQUIRED_CARD_FIELDS } from '@mageguildwars/contracts';

export type RequiredField = (typeof REQUIRED_CARD_FIELDS)[number];

export const REQUIRED_FIELD_LABELS: Record<RequiredField, string> = {
  appearance: 'wygląd',
  avatar: 'avatar',
  backstory: 'historia',
  birthDate: 'data urodzenia',
  firstName: 'imię',
  guildId: 'gildia',
  origin: 'pochodzenie',
  personality: 'charakter',
};
