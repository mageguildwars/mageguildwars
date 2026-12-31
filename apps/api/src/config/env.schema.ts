import { z } from 'zod';

/** NODE_ENV chooses the file, so it has to come from the process and not from the file itself */
export const getEnvFileName = (nodeEnv = 'development') => `.env.${nodeEnv}`;

export const envSchema = z
  .object({
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    GOOGLE_CLIENT_ID: z.string().min(1),
    GOOGLE_CLIENT_SECRET: z.string().min(1),
    // Has to match the address registered in Google exactly
    GOOGLE_REDIRECT_URI: z.url({ protocol: /^https?$/ }),
    MAIL_FROM: z.string().min(1),
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(3001),
    SMTP_HOST: z.string().min(1),
    SMTP_PASSWORD: z.string().min(1).optional(),
    SMTP_PORT: z.coerce.number().int().positive(),
    SMTP_SECURE: z.stringbool().default(false),
    SMTP_USER: z.string().min(1).optional(),
    TRUST_PROXY_HOPS: z.coerce.number().int().nonnegative().default(0),
    // No default: files saved inside the application image would vanish with the next deployment
    UPLOADS_DIR: z.string().min(1),
    // Only the origin matters: it is compared with the Origin header and used as a base for e-mail links
    WEB_URL: z.url({ protocol: /^https?$/ }).transform((value) => new URL(value).origin),
  })
  .refine((env) => (env.SMTP_USER === undefined) === (env.SMTP_PASSWORD === undefined), {
    message: 'SMTP_USER and SMTP_PASSWORD must be set together',
    path: ['SMTP_USER'],
  });

export type Env = z.infer<typeof envSchema>;

export const validateEnv = (config: Record<string, unknown>): Env => {
  const result = envSchema.safeParse(config);

  if (!result.success) {
    throw new Error(`Invalid environment configuration:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
};
