const UNIQUE_VIOLATION = '23505';

/** Returns the violated constraint name when the error (or its cause) is a PostgreSQL unique violation */
export const getUniqueViolation = (error: unknown): string | undefined => {
  if (!(error instanceof Error)) {
    return undefined;
  }

  if (
    'code' in error &&
    error.code === UNIQUE_VIOLATION &&
    'constraint' in error &&
    typeof error.constraint === 'string'
  ) {
    return error.constraint;
  }

  return getUniqueViolation(error.cause);
};
