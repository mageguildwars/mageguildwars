const pluralRules = new Intl.PluralRules('pl');

const FORMS: Partial<Record<Intl.LDMLPluralRule, string>> = { few: 'postacie', one: 'postać' };

export const formatCharacterCount = (count: number): string =>
  `${count} ${FORMS[pluralRules.select(count)] ?? 'postaci'}`;
