import {
  type CharacterSummary,
  HIDDEN_TAGS,
  type HiddenTag,
  PERMISSION_KEYS,
  PERMISSIONS,
  type RoleKey,
} from '@mageguildwars/contracts';

import { canSeeFragment, type ContentReader } from './hidden-content';

const GUILD = 'fairy-tail';
const AUDIENCES: Partial<Record<HiddenTag, string[]>> = { dla: ['natsu'], gildia: [GUILD] };

const createReader = (role: RoleKey, id: string, guildId: string | null = null): ContentReader => ({
  activeCharacter: { firstName: id, id, role, status: 'approved' } satisfies CharacterSummary,
  guildId,
  permissions: PERMISSION_KEYS.filter((key) => PERMISSIONS[key].roles.some((r) => r === role)),
});

const listVisible = (reader: ContentReader, isAuthor = false) =>
  HIDDEN_TAGS.filter((tag) =>
    canSeeFragment({ audience: AUDIENCES[tag] ?? [], tag }, reader, { isAuthor }),
  );

describe('canSeeFragment', () => {
  it.each<[string, ContentReader, HiddenTag[]]>([
    ['a guest', null, []],
    ['a stranger', createReader('player', 'gray'), []],
    ['a member of another guild', createReader('player', 'gray', 'lamia-scale'), []],
    ['a member of the guild', createReader('player', 'gray', GUILD), ['gildia']],
    ['an addressee', createReader('player', 'natsu'), ['dla']],
    ['a Game Master', createReader('game_master', 'mg'), ['mg', 'misja', 'dla', 'gildia']],
    ['a Moderator', createReader('moderator', 'mod'), [...HIDDEN_TAGS]],
    ['an Administrator', createReader('admin', 'admin'), [...HIDDEN_TAGS]],
    [
      'an account without a character',
      { activeCharacter: null, guildId: null, permissions: [] },
      [],
    ],
  ])('%s', (_name, reader, expected) => {
    expect(listVisible(reader)).toEqual(expected);
  });

  it('an author sees everything except notes of the mission staff', () => {
    expect(listVisible(createReader('player', 'gray'), true)).toEqual([
      'hide',
      'mg',
      'dla',
      'gildia',
    ]);
  });
});
