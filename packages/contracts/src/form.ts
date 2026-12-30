import type { z } from 'zod';

type FormResult<T> =
  { data: T; success: true } | { fields: Record<string, string>; success: false };

/** Validates form values and keeps the first message of each field, like the API does */
export const parseForm = <T>(schema: z.ZodType<T>, values: unknown): FormResult<T> => {
  const result = schema.safeParse(values);

  if (result.success) {
    return { data: result.data, success: true };
  }

  const fields: Record<string, string> = {};

  for (const { message, path } of result.error.issues) {
    fields[String(path[0] ?? '')] ??= message;
  }

  return { fields, success: false };
};

export type FormSchema<T> = z.ZodType<T>;
