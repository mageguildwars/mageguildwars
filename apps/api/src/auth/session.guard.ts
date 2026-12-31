import { CanActivate, ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Response } from 'express';

import { ApiException } from '../common/api.exception';
import { PUBLIC_METADATA } from '../permissions/decorators';
import { CurrentUserService } from './current-user.service';
import type { RequestWithAuth } from './request-auth';
import { SessionsService } from './sessions.service';

/** Attaches the signed-in account to the request; public endpoints also accept guests and banned accounts */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly currentUser: CurrentUserService,
    private readonly reflector: Reflector,
    private readonly sessions: SessionsService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const http = context.switchToHttp();
    const request = http.getRequest<RequestWithAuth>();
    const session = await this.sessions.resume(request, http.getResponse<Response>());
    const user = session && (await this.currentUser.load(session.userId));

    if (user) {
      request.auth = { user };
    }

    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(PUBLIC_METADATA, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    if (!user) {
      throw new ApiException(HttpStatus.UNAUTHORIZED, 'UNAUTHENTICATED', 'Zaloguj się.');
    }

    if (user.ban) {
      throw new ApiException(HttpStatus.FORBIDDEN, 'ACCOUNT_BANNED', 'Konto jest zablokowane.');
    }

    return true;
  }
}
