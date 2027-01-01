import { formatCharacterCount } from './formatCharacterCount';

describe('formatCharacterCount', () => {
  it('uses the Polish plural forms', () => {
    expect([0, 1, 2, 5, 12, 22].map(formatCharacterCount)).toEqual([
      '0 postaci',
      '1 postać',
      '2 postacie',
      '5 postaci',
      '12 postaci',
      '22 postacie',
    ]);
  });
});
