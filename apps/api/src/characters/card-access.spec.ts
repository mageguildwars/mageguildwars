import {
  CHARACTER_BASIC_FIELDS,
  CHARACTER_DESCRIPTION_FIELDS,
  type CharacterStatus,
  PERMISSION_KEYS,
  type PermissionKey,
  PERMISSIONS,
  ROLE_KEYS,
  type RoleKey,
} from '@mageguildwars/contracts';

import { canDecideOnCard, canViewCard, listEditableFields } from './card-access';

const BASIC = CHARACTER_BASIC_FIELDS;
const TEXTS = CHARACTER_DESCRIPTION_FIELDS;
const ALL = [...BASIC, ...TEXTS];
/** Without the name, the guild and the rank in it */
const OWN_BASIC = ['birthDate', 'origin'];
const OWN = [...OWN_BASIC, ...TEXTS];
const STAFF_TEXTS = ['avatar', 'signature'];

const permissionsOf = (role: RoleKey) =>
  PERMISSION_KEYS.filter((key) => PERMISSIONS[key].roles.some((r) => r === role));

describe('listEditableFields', () => {
  it.each<[CharacterStatus, string[]]>([
    ['draft', OWN],
    ['rejected', OWN],
    ['pending', []],
    ['story_approved', TEXTS],
    ['final_pending', []],
    ['approved', TEXTS],
  ])('the own card of a player: %s', (status, expected) => {
    const card = { hasGuild: true, isOwn: true, role: 'player', status } as const;

    expect(listEditableFields(card, permissionsOf('player'))).toEqual(expected);
  });

  it.each<[CharacterStatus, string[]]>([
    ['draft', ['birthDate', 'guildId', 'origin', ...TEXTS]],
    ['pending', []],
    ['story_approved', TEXTS],
  ])('the own card of a player without a guild: %s', (status, expected) => {
    const card = { hasGuild: false, isOwn: true, role: 'player', status } as const;

    expect(listEditableFields(card, permissionsOf('player'))).toEqual(expected);
  });

  it.each<[RoleKey, CharacterStatus, string[]]>([
    ['player', 'approved', []],
    ['game_master', 'approved', []],
    ['moderator', 'approved', ALL],
    ['moderator', 'pending', ALL],
    ['moderator', 'rejected', ALL],
    ['moderator', 'story_approved', ALL],
    ['moderator', 'final_pending', ALL],
    ['moderator', 'draft', []],
    ['admin', 'approved', ALL],
    ['admin', 'draft', []],
  ])('a card of another player, as %s: %s', (actor, status, expected) => {
    const card = { hasGuild: true, isOwn: false, role: 'player', status } as const;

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
    const card = {
      hasGuild: true,
      isOwn,
      role: isOwn ? actor : 'game_master',
      status: 'approved',
    } as const;

    expect(listEditableFields(card, permissionsOf(actor))).toEqual(expected);
  });

  it('a restriction of the account takes away its part of the card', () => {
    const card = { hasGuild: true, isOwn: true, role: 'player', status: 'draft' } as const;
    const without = (restricted: string) =>
      permissionsOf('player').filter((key) => key !== restricted);

    expect(listEditableFields(card, without('character.edit.history.own'))).toEqual(OWN_BASIC);
    expect(listEditableFields(card, without('character.edit.basic.own'))).toEqual(TEXTS);
  });
});

const createReader = (role: RoleKey, restricted?: PermissionKey) => ({
  activeCharacter: { firstName: role, id: role, role, status: 'approved' } as const,
  id: 'account',
  permissions: permissionsOf(role).filter((key) => key !== restricted),
});

const ACCOUNT_WITHOUT_CHARACTER = { activeCharacter: null, permissions: [] };

describe('canViewCard', () => {
  const canView = (
    status: CharacterStatus,
    reader: Parameters<typeof canViewCard>[1],
    isOwn = false,
  ) => canViewCard({ isOwn, role: 'player', status }, reader);

  it.each<CharacterStatus>([
    'approved',
    'draft',
    'final_pending',
    'pending',
    'rejected',
    'story_approved',
  ])('the owner sees the card: %s', (status) => {
    expect(canView(status, createReader('player'), true)).toBe(true);
  });

  it('everybody sees an approved card, unless the account is restricted', () => {
    for (const role of ROLE_KEYS) {
      expect(canView('approved', createReader(role))).toBe(true);
    }

    expect(canView('approved', null)).toBe(true);
    expect(canView('approved', ACCOUNT_WITHOUT_CHARACTER)).toBe(true);
    expect(canView('approved', createReader('player', 'character.view.other'))).toBe(false);
  });

  it.each<[CharacterStatus, RoleKey[]]>([
    ['draft', []],
    ['pending', ['moderator', 'admin']],
    ['rejected', ['moderator', 'admin']],
    ['story_approved', ['moderator', 'admin']],
    ['final_pending', ['moderator', 'admin']],
  ])('a card of somebody else: %s', (status, expected) => {
    expect(ROLE_KEYS.filter((role) => canView(status, createReader(role)))).toEqual(expected);
    expect(canView(status, null)).toBe(false);
    expect(canView(status, ACCOUNT_WITHOUT_CHARACTER)).toBe(false);
  });

  it('a staff profile has no card', () => {
    const profile = { isOwn: true, role: 'admin', status: 'approved' } as const;

    expect(canViewCard(profile, createReader('admin'))).toBe(false);
  });
});

describe('canDecideOnCard', () => {
  it.each<[RoleKey, boolean, boolean]>([
    ['player', false, false],
    ['game_master', false, false],
    ['moderator', true, false],
    ['admin', true, true],
  ])('%s: a card of somebody else %s, from the own account %s', (role, other, own) => {
    expect(canDecideOnCard({ userId: 'somebody' }, createReader(role))).toBe(other);
    expect(canDecideOnCard({ userId: 'account' }, createReader(role))).toBe(own);
  });
});
