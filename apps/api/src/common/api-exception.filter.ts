import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus, Logger } from '@nestjs/common';
import type { Response } from 'express';

import { type ApiErrorBody, IMAGE_TOO_LARGE_MESSAGE } from '@mageguildwars/contracts';

import { ApiException } from './api.exception';

const KNOWN_ERRORS: Partial<Record<number, ApiErrorBody>> = {
  [HttpStatus.NOT_FOUND]: { code: 'NOT_FOUND', message: 'Nie znaleziono.' },
  [HttpStatus.PAYLOAD_TOO_LARGE]: {
    code: 'REQUEST_FAILED',
    message: `Przesłane dane są za duże. ${IMAGE_TOO_LARGE_MESSAGE}`,
  },
  [HttpStatus.TOO_MANY_REQUESTS]: {
    code: 'TOO_MANY_REQUESTS',
    message: 'Za dużo prób. Odczekaj chwilę i spróbuj ponownie.',
  },
};

const REQUEST_FAILED: ApiErrorBody = {
  code: 'REQUEST_FAILED',
  message: 'Nie udało się przetworzyć zapytania.',
};

const INTERNAL_ERROR: ApiErrorBody = {
  code: 'INTERNAL_ERROR',
  message: 'Coś poszło nie tak po naszej stronie. Spróbuj ponownie później.',
};

// Covers both Nest exceptions (`status`) and errors raised by express middleware, e.g. malformed JSON
const getClientErrorStatus = (exception: unknown): number | undefined => {
  const status =
    exception instanceof Error && 'status' in exception ? Number(exception.status) : undefined;

  return status !== undefined && status >= 400 && status < 500 ? status : undefined;
};

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof ApiException) {
      response.status(exception.getStatus()).json(exception.getResponse());
      return;
    }

    const status = getClientErrorStatus(exception);

    if (status !== undefined) {
      response.status(status).json(KNOWN_ERRORS[status] ?? REQUEST_FAILED);
      return;
    }

    this.logger.error(exception);
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json(INTERNAL_ERROR);
  }
}
