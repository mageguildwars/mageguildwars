import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

import type { CurrentUser } from '@mageguildwars/contracts';

export type RequestWithAuth = Request & { auth?: { user: CurrentUser } };

const getUser = (context: ExecutionContext): CurrentUser => {
  const { auth } = context.switchToHttp().getRequest<RequestWithAuth>();

  if (!auth) {
    throw new Error('The signed-in account was read on a public endpoint');
  }

  return auth.user;
};

/** The signed-in account; use only on endpoints that are not public */
export const SignedInUser = createParamDecorator((_data: unknown, context: ExecutionContext) =>
  getUser(context),
);

/** Id of the signed-in account; use only on endpoints that are not public */
export const UserId = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => getUser(context).id,
);
