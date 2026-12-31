import { readCookie } from './session-cookie';

describe('readCookie', () => {
  it('finds a cookie among others', () => {
    expect(readCookie('theme=dark; mgw_session=abc-123; x=1', 'mgw_session')).toBe('abc-123');
  });

  it('does not match a cookie whose name only ends the same', () => {
    expect(readCookie('other_mgw_session=abc', 'mgw_session')).toBeUndefined();
  });

  it('returns undefined without a cookie header', () => {
    expect(readCookie(undefined, 'mgw_session')).toBeUndefined();
  });
});
