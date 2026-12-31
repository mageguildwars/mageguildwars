import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';

import {
  type ApiErrorBody,
  type GoogleSignInErrorCode,
  isGoogleSignInErrorCode,
} from '@mageguildwars/contracts';

import { ApiException } from '../common/api.exception';
import type { Env } from '../config/env.schema';

const getCode = (exception: unknown): GoogleSignInErrorCode => {
  const code =
    exception instanceof ApiException ? (exception.getResponse() as ApiErrorBody).code : undefined;

  return isGoogleSignInErrorCode(code) ? code : 'GOOGLE_SIGN_IN_FAILED';
};

// Only messages and OAuth error codes: the raw error may carry the parameters of the request
const describeError = (error: unknown): string =>
  error instanceof Error
    ? [
        error.message,
        'error' in error && String(error.error),
        error.cause instanceof Error && describeError(error.cause),
      ]
        .filter(Boolean)
        .join(': ')
    : String(error);

/** These endpoints are opened as pages, so an error leads back to the sign-in page instead of raw JSON */
@Catch()
export class GoogleErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(GoogleErrorFilter.name);

  constructor(private readonly config: ConfigService<Env, true>) {}

  catch(exception: unknown, host: ArgumentsHost) {
    if (!(exception instanceof HttpException)) {
      this.logger.error(`Google sign-in failed: ${describeError(exception)}`);
    }

    const url = new URL('/login', this.config.get('WEB_URL', { infer: true }));
    url.searchParams.set('error', getCode(exception));
    host.switchToHttp().getResponse<Response>().redirect(url.href);
  }
}
