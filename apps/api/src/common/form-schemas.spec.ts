import {
  AUDIENCE_MAX_SIZE,
  characterCardSchema,
  characterNameSchema,
  createCharacterSchema,
  emailSchema,
  loginSchema,
  passwordSchema,
  startingPdSchema,
} from '@mageguildwars/contracts';

const messageOf = (value: string) => passwordSchema.safeParse(value).error?.issues[0]?.message;

describe('form schemas', () => {
  it.each(['Smocza-Luska-26', 'zażółć GĘŚLĄ jaźń 1!'])('accepts the password "%s"', (value) => {
    expect(passwordSchema.safeParse(value).success).toBe(true);
  });

  it.each([
    ['Krotkie-1', 'co najmniej 14 znaków'],
    ['smocza-luska-26', 'duża litera'],
    ['SMOCZA-LUSKA-26', 'mała litera'],
    ['Smocza-Luska-xx', 'cyfra'],
    ['SmoczaLuska2026', 'znak specjalny'],
    ['Smocza Luska 2026', 'znak specjalny'],
  ])('rejects the password "%s": %s', (value, rule) => {
    expect(messageOf(value)).toBe(`Hasło nie spełnia zasad: ${rule}.`);
  });

  it('rejects a password longer than 128 characters', () => {
    expect(messageOf(`Aa1-${'x'.repeat(125)}`)).toContain('najwyżej 128');
  });

  it('normalizes e-mail addresses', () => {
    expect(emailSchema.parse('  Natsu@Example.TEST ')).toBe('natsu@example.test');
  });

  it('does not allow "@" in a login', () => {
    expect(loginSchema.safeParse('natsu@guild').success).toBe(false);
  });

  it('collapses whitespace in a character name', () => {
    expect(characterNameSchema.parse('  MG   Selene ')).toBe('MG Selene');
  });

  it.each(['N', 'Natsu<b>', '1234', '--'])('rejects the character name "%s"', (value) => {
    expect(characterNameSchema.safeParse(value).success).toBe(false);
  });

  it.each([
    [{}, {}],
    [{ lastName: ' ' }, { lastName: null }],
    [{ lastName: null }, { lastName: null }],
    [{ lastName: ' Dragneel ' }, { lastName: 'Dragneel' }],
  ])('a new character may have a last name: %j', (input, expected) => {
    const character = { firstName: 'Natsu', guildId: '00000000-0000-4000-8000-000000000000' };

    expect(createCharacterSchema.parse({ ...character, ...input })).toEqual({
      ...character,
      ...expected,
    });
  });

  it.each(['', undefined, 'fairy-tail'])('a new character needs a guild, not %j', (guildId) => {
    const result = createCharacterSchema.safeParse({ firstName: 'Natsu', guildId });

    expect(result.error?.issues[0]?.message).toBe('Wybierz gildię z listy.');
  });

  it('an empty field of a card clears it, a missing one is left out', () => {
    expect(
      characterCardSchema.parse({ backstory: ' ', birthDate: '', guildId: '', lastName: '' }),
    ).toEqual({ backstory: null, birthDate: null, guildId: null, lastName: null });
  });

  it.each([
    ['birthDate', 'x'.repeat(61)],
    ['lastName', 'x'.repeat(41)],
    ['lastName', '1234'],
    ['guildId', 'fairy-tail'],
  ])('rejects a wrong %s on a card', (field, value) => {
    expect(characterCardSchema.safeParse({ [field]: value }).success).toBe(false);
  });

  it.each([
    ['0', 0],
    [' 60 ', 60],
    [25, 25],
  ])('accepts %j as starting PD', (startingPd, expected) => {
    expect(startingPdSchema.parse({ startingPd })).toEqual({ startingPd: expected });
  });

  it.each(['', ' ', '-1', '61', '1.5', 'dużo', null, undefined])(
    'rejects %j as starting PD',
    (startingPd) => {
      expect(startingPdSchema.safeParse({ startingPd }).error?.issues[0]?.message).toBe(
        'Podaj liczbę całkowitą od 0 do 60.',
      );
    },
  );

  it('limits the number of characters in one [dla]', () => {
    const accepts = (count: number) => {
      const ids = Array.from({ length: count }, () => '0b6f1c52-6a0e-4a53-9d0a-0d8f6c1f2a11');

      return characterCardSchema.safeParse({ trivia: `[dla=${ids.join(',')}]x[/dla]` }).success;
    };

    expect(accepts(AUDIENCE_MAX_SIZE)).toBe(true);
    expect(accepts(AUDIENCE_MAX_SIZE + 1)).toBe(false);
  });
});
