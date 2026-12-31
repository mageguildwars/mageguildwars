import { ROLE_KEYS, type RoleKey } from '@mageguildwars/contracts';

/** The highest role among the characters of an account; without any it counts as a player */
export const getAccountRank = (roles: readonly RoleKey[]): RoleKey =>
  ROLE_KEYS.findLast((role) => roles.includes(role)) ?? 'player';

/** Hierarchy of accounts: docs/permissions/model.md, "Ograniczenia poza macierzą" */
export const canManageAccount = (actorRole: RoleKey, rank: RoleKey): boolean =>
  actorRole === 'admin' ||
  (actorRole === 'moderator' && (rank === 'player' || rank === 'game_master'));
