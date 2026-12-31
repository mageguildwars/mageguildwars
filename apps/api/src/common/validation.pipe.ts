import { HttpStatus, StandardSchemaValidationPipe } from '@nestjs/common';

import { ApiException } from './api.exception';

type Issues = Parameters<
  NonNullable<
    NonNullable<ConstructorParameters<typeof StandardSchemaValidationPipe>[0]>['exceptionFactory']
  >
>[0];

const toFields = (issues: Issues) => {
  const fields: Record<string, string> = {};

  for (const { message, path } of issues) {
    const segment = path?.[0];
    const key = String(typeof segment === 'object' ? segment.key : (segment ?? ''));
    fields[key] ??= message;
  }

  return fields;
};

export const createValidationPipe = () =>
  new StandardSchemaValidationPipe({
    exceptionFactory: (issues) =>
      new ApiException(
        HttpStatus.BAD_REQUEST,
        'VALIDATION_FAILED',
        'Popraw zaznaczone pola.',
        toFields(issues),
      ),
  });
