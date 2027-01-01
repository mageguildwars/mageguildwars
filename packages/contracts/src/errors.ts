export type ApiErrorBody = {
  code: ApiErrorCode;
  /** Validation messages keyed by form field, present only for `VALIDATION_FAILED` and conflicts */
  fields?: Record<string, string>;
  message: string;
};

export type ApiErrorCode =
  | 'ACCOUNT_BANNED'
  | 'CARD_CHANGED'
  | 'EMAIL_NOT_VERIFIED'
  | 'EMAIL_TAKEN'
  | 'FORBIDDEN'
  | 'INTERNAL_ERROR'
  | 'INVALID_CREDENTIALS'
  | 'INVALID_LINK'
  | 'LOGIN_TAKEN'
  | 'NAME_TAKEN'
  | 'NOT_FOUND'
  | 'REQUEST_FAILED'
  | 'TOO_MANY_REQUESTS'
  | 'UNAUTHENTICATED'
  | 'VALIDATION_FAILED'
  | 'WRONG_PASSWORD';
