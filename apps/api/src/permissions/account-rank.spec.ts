import { ROLE_KEYS } from '@mageguildwars/contracts';

import { canManageAccount, getAccountRank } from './account-rank';

describe('getAccountRank', () => {
  it('is the highest role, regardless of the order of characters', () => {
    expect(getAccountRank(['player', 'moderator', 'game_master'])).toBe('moderator');
  });

  it('is a player without any characters', () => {
    expect(getAccountRank([])).toBe('player');
  });
});

describe('canManageAccount', () => {
  it.each([
    ['player', []],
    ['game_master', []],
    ['moderator', ['player', 'game_master']],
    ['admin', ['player', 'game_master', 'moderator', 'admin']],
  ] as const)('%s manages accounts ranked: %j', (actorRole, expected) => {
    expect(ROLE_KEYS.filter((rank) => canManageAccount(actorRole, rank))).toEqual(expected);
  });
});
