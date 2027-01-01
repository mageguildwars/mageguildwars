import type { CharacterSummary } from '@mageguildwars/contracts';

/** A card in progress opens in the editor; a staff profile has nothing but the editor */
export const getOwnCardPath = ({ id, role, status }: CharacterSummary): string =>
  role !== 'player' || status === 'draft' || status === 'rejected'
    ? `/characters/${id}/edit`
    : `/characters/${id}`;
