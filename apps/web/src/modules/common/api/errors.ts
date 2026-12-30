import type { ApiErrorBody } from '@mageguildwars/contracts';

import { ApiError } from './client';

const CONNECTION_ERROR =
  'Nie udało się połączyć z serwerem. Sprawdź połączenie i spróbuj ponownie.';

export const getApiErrorBody = (error: unknown): ApiErrorBody | undefined => {
  const body = error instanceof ApiError ? error.body : undefined;

  return typeof body === 'object' && body !== null && 'code' in body
    ? (body as ApiErrorBody)
    : undefined;
};

/** Message for the user: the API answers in Polish, anything else means it could not be reached */
export const getErrorMessage = (error: unknown): string =>
  getApiErrorBody(error)?.message ?? CONNECTION_ERROR;
