import {
  characterNameSchema,
  emailSchema,
  loginSchema,
  passwordSchema,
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
});
