import type { ThrottlerModuleOptions } from '@nestjs/throttler';
import type { Request } from 'express';

const MINUTE_MS = 60 * 1000;

const getIdentifier = (request: Request): string | undefined => {
  const body: unknown = request.body;

  return typeof body === 'object' &&
    body !== null &&
    'identifier' in body &&
    typeof body.identifier === 'string'
    ? body.identifier.trim().toLowerCase()
    : undefined;
};

/** Two limits apply to every endpoint: per IP, and per IP + account for requests that carry a login */
export const THROTTLER_OPTIONS: ThrottlerModuleOptions = {
  throttlers: [
    { limit: 300, name: 'default', ttl: MINUTE_MS },
    {
      getTracker: (request) => `${request.ip}|${getIdentifier(request as Request)}`,
      limit: 10,
      name: 'account',
      skipIf: (context) =>
        getIdentifier(context.switchToHttp().getRequest<Request>()) === undefined,
      ttl: 15 * MINUTE_MS,
    },
  ],
};

export const SIGN_IN_LIMIT = { default: { limit: 50, ttl: 15 * MINUTE_MS } };
export const CURRENT_PASSWORD_LIMIT = { default: { limit: 10, ttl: 15 * MINUTE_MS } };
export const EMAIL_LINK_LIMIT = { default: { limit: 10, ttl: 15 * MINUTE_MS } };
