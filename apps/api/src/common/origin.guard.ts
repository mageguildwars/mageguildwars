import { CanActivate, ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

import type { Env } from '../config/env.schema';
import { ApiException } from './api.exception';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** CSRF protection: state-changing requests are accepted only from our own web app */
@Injectable()
export class OriginGuard implements CanActivate {
  constructor(private readonly config: ConfigService<Env, true>) {}

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();

    if (
      SAFE_METHODS.has(request.method) ||
      request.headers.origin === this.config.get('WEB_URL', { infer: true })
    ) {
      return true;
    }

    throw new ApiException(
      HttpStatus.FORBIDDEN,
      'FORBIDDEN',
      'Zapytanie pochodzi z niedozwolonej strony.',
    );
  }
}
