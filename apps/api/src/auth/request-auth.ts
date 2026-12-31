import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

import type { CurrentUser } from '@mageguildwars/contracts';

export type RequestWithAuth = Request & { auth?: { user: CurrentUser } };

/** Id of the signed-in account; use only on endpoints that are not public */
export const UserId = createParamDecorator((_data: unknown, context: ExecutionContext) => {
  const { auth } = context.switchToHttp().getRequest<RequestWithAuth>();

  if (!auth) {
    throw new Error('UserId used on a public endpoint');
  }

  return auth.user.id;
});
