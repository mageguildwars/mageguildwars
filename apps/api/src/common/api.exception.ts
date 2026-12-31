import { HttpException, HttpStatus } from '@nestjs/common';

import type { ApiErrorBody, ApiErrorCode } from '@mageguildwars/contracts';

export class ApiException extends HttpException {
  constructor(
    status: HttpStatus,
    code: ApiErrorCode,
    message: string,
    fields?: Record<string, string>,
  ) {
    super({ code, fields, message } satisfies ApiErrorBody, status);
  }
}
