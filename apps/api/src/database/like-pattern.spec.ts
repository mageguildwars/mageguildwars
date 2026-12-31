import { toContainsPattern } from './like-pattern';

describe('toContainsPattern', () => {
  it('escapes wildcards', () => {
    expect(toContainsPattern('a_b%c\\')).toBe('%a\\_b\\%c\\\\%');
  });
});
