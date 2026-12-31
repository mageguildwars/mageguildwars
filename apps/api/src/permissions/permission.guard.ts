import { CanActivate, ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import type { PermissionKey } from '@mageguildwars/contracts';

import type { RequestWithAuth } from '../auth/request-auth';
import { ApiException } from '../common/api.exception';
import { PERMISSION_METADATA } from './decorators';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const required = this.reflector.getAllAndOverride<PermissionKey | undefined>(
      PERMISSION_METADATA,
      [context.getHandler(), context.getClass()],
    );
    const { auth } = context.switchToHttp().getRequest<RequestWithAuth>();

    if (!required || auth?.user.permissions.includes(required)) {
      return true;
    }

    throw new ApiException(HttpStatus.FORBIDDEN, 'FORBIDDEN', 'Nie masz do tego uprawnień.');
  }
}
