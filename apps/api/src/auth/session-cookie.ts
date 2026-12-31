import type { CookieOptions } from 'express';

// The __Host- prefix makes the browser enforce Secure, Path=/ and no Domain, so dev and prod subdomains cannot share it
export const getSessionCookieName = (isProduction: boolean) =>
  isProduction ? '__Host-mgw_session' : 'mgw_session';

export const getSessionCookieOptions = (isProduction: boolean): CookieOptions => ({
  httpOnly: true,
  path: '/',
  sameSite: 'lax',
  secure: isProduction,
});

export const readCookie = (header: string | undefined, name: string): string | undefined => {
  const prefix = `${name}=`;

  return header
    ?.split(';')
    .map((pair) => pair.trim())
    .find((pair) => pair.startsWith(prefix))
    ?.slice(prefix.length);
};
