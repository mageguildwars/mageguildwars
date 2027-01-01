import {
  CHARACTER_BASIC_FIELDS,
  CHARACTER_DESCRIPTION_FIELDS,
  type CharacterStatus,
  PERMISSION_KEYS,
  PERMISSIONS,
  type RoleKey,
} from '@mageguildwars/contracts';

import { listEditableFields } from './card-access';

const BASIC = CHARACTER_BASIC_FIELDS;
const TEXTS = CHARACTER_DESCRIPTION_FIELDS;
const ALL = [...BASIC, ...TEXTS];
const STAFF_TEXTS = ['avatar', 'signature'];

const permissionsOf = (role: RoleKey) =>
  PERMISSION_KEYS.filter((key) => PERMISSIONS[key].roles.some((r) => r === role));

describe('listEditableFields', () => {
  it.each<[CharacterStatus, string[]]>([
    ['draft', ALL],
    ['rejected', ALL],
    ['pending', []],
    ['approved', TEXTS],
  ])('the own card of a player: %s', (status, expected) => {
    const card = { isOwn: true, role: 'player', status } as const;

    expect(listEditableFields(card, permissionsOf('player'))).toEqual(expected);
  });

  it.each<[RoleKey, CharacterStatus, string[]]>([
    ['player', 'approved', []],
    ['game_master', 'approved', []],
    ['moderator', 'approved', ALL],
    ['moderator', 'pending', ALL],
    ['moderator', 'rejected', ALL],
    ['moderator', 'draft', []],
    ['admin', 'approved', ALL],
    ['admin', 'draft', []],
  ])('a card of another player, as %s: %s', (actor, status, expected) => {
    const card = { isOwn: false, role: 'player', status } as const;

    expect(listEditableFields(card, permissionsOf(actor))).toEqual(expected);
  });

  it.each<[RoleKey, boolean, string[]]>([
    ['game_master', true, STAFF_TEXTS],
    ['moderator', true, STAFF_TEXTS],
    ['admin', true, ['firstName', ...STAFF_TEXTS]],
    ['player', false, []],
    ['moderator', false, []],
    ['admin', false, ['firstName', ...STAFF_TEXTS]],
  ])('a staff profile, as %s (own: %s)', (actor, isOwn, expected) => {
    const card = { isOwn, role: isOwn ? actor : 'game_master', status: 'approved' } as const;

    expect(listEditableFields(card, permissionsOf(actor))).toEqual(expected);
  });

  it('a restriction of the account takes away its part of the card', () => {
    const card = { isOwn: true, role: 'player', status: 'draft' } as const;
    const without = (restricted: string) =>
      permissionsOf('player').filter((key) => key !== restricted);

    expect(listEditableFields(card, without('character.edit.history.own'))).toEqual(BASIC);
    expect(listEditableFields(card, without('character.edit.basic.own'))).toEqual(TEXTS);
  });
});
