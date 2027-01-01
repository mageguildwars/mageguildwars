import { HttpStatus } from '@nestjs/common';

import { ApiException } from '../common/api.exception';

export const createFieldsError = (fields: Record<string, string>) =>
  new ApiException(
    HttpStatus.BAD_REQUEST,
    'VALIDATION_FAILED',
    Object.values(fields)[0] ?? '',
    fields,
  );

export const createRequiredFieldsError = (fields: readonly string[]) =>
  createFieldsError(Object.fromEntries(fields.map((field) => [field, 'To pole jest wymagane.'])));

export const createForbiddenError = (message = 'Nie masz do tego uprawnień.') =>
  new ApiException(HttpStatus.FORBIDDEN, 'FORBIDDEN', message);

/** The same for a missing card and a hidden one, so that drafts stay unknown to others */
export const createCardNotFoundError = () =>
  new ApiException(HttpStatus.NOT_FOUND, 'NOT_FOUND', 'Nie znaleziono tej karty.');
