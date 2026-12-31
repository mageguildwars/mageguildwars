import { z } from 'zod';

import type { CharacterSummary } from './character.js';
import type { Restriction } from './moderation.js';
import type { PermissionKey } from './permissions.js';

export const PASSWORD_MIN_LENGTH = 14;
export const PASSWORD_MAX_LENGTH = 128;

// Exported separately so that forms can show which rules are already met
export const PASSWORD_RULES = [
  {
    label: `co najmniej ${PASSWORD_MIN_LENGTH} znaków`,
    test: (value: string) => value.length >= PASSWORD_MIN_LENGTH,
  },
  { label: 'mała litera', test: (value: string) => /\p{Ll}/u.test(value) },
  { label: 'duża litera', test: (value: string) => /\p{Lu}/u.test(value) },
  { label: 'cyfra', test: (value: string) => /\d/.test(value) },
  { label: 'znak specjalny', test: (value: string) => /[^\p{L}\p{N}\s]/u.test(value) },
];

export const passwordSchema = z
  .string()
  .max(PASSWORD_MAX_LENGTH, `Hasło może mieć najwyżej ${PASSWORD_MAX_LENGTH} znaków.`)
  .superRefine((value, context) => {
    const missing = PASSWORD_RULES.filter((rule) => !rule.test(value)).map((rule) => rule.label);

    if (missing.length > 0) {
      context.addIssue({
        code: 'custom',
        message: `Hasło nie spełnia zasad: ${missing.join(', ')}.`,
      });
    }
  });

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'Adres e-mail jest za długi.')
  .pipe(z.email('Podaj poprawny adres e-mail.'));

export const loginSchema = z
  .string()
  .trim()
  .min(3, 'Login musi mieć co najmniej 3 znaki.')
  .max(30, 'Login może mieć najwyżej 30 znaków.')
  .regex(
    /^[\p{L}\p{N}._-]+$/u,
    'Login może zawierać tylko litery, cyfry, kropkę, podkreślenie i łącznik.',
  );

const tokenSchema = z.string().min(1, 'Link jest niepełny.').max(100, 'Link jest nieprawidłowy.');

export const registerSchema = z.object({
  email: emailSchema,
  login: loginSchema,
  password: passwordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const signInSchema = z.object({
  identifier: z.string().trim().min(1, 'Podaj login lub e-mail.').max(254, 'Login jest za długi.'),
  // Only presence is checked: the password rules apply when it is being set
  password: z.string().min(1, 'Podaj hasło.').max(PASSWORD_MAX_LENGTH, 'Hasło jest za długie.'),
});

export type SignInInput = z.infer<typeof signInSchema>;

export const emailRequestSchema = z.object({ email: emailSchema });

export type EmailRequestInput = z.infer<typeof emailRequestSchema>;

export const verifyEmailSchema = z.object({ token: tokenSchema });

export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

export const resetPasswordSchema = z.object({ password: passwordSchema, token: tokenSchema });

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

const currentPasswordSchema = z
  .string()
  .min(1, 'Podaj obecne hasło.')
  .max(PASSWORD_MAX_LENGTH, 'Hasło jest za długie.');

export const changePasswordSchema = z.object({
  currentPassword: currentPasswordSchema,
  password: passwordSchema,
});

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const changeLoginSchema = z.object({ login: loginSchema });

export type ChangeLoginInput = z.infer<typeof changeLoginSchema>;

export const changeEmailSchema = z.object({
  currentPassword: currentPasswordSchema,
  email: emailSchema,
});

export type ChangeEmailInput = z.infer<typeof changeEmailSchema>;

export const confirmEmailChangeSchema = z.object({ token: tokenSchema });

export type ConfirmEmailChangeInput = z.infer<typeof confirmEmailChangeSchema>;

/** Passed as `?error=` to the sign-in page, because the browser comes back from Google with a redirect */
export const GOOGLE_SIGN_IN_ERRORS = {
  EMAIL_NOT_VERIFIED:
    'Google nie potwierdza adresu tego konta. Potwierdź go w Google albo załóż konto z hasłem.',
  EMAIL_TAKEN:
    'Ten adres ma już inne konto. Jeśli jest Twoje, zaloguj się loginem lub e-mailem i hasłem.',
  GOOGLE_SIGN_IN_FAILED: 'Nie udało się zalogować przez Google. Spróbuj ponownie.',
};

export type GoogleSignInErrorCode = keyof typeof GOOGLE_SIGN_IN_ERRORS;

export const isGoogleSignInErrorCode = (value: unknown): value is GoogleSignInErrorCode =>
  typeof value === 'string' && Object.hasOwn(GOOGLE_SIGN_IN_ERRORS, value);

export type AuthProvider = 'google' | 'local';

export type CurrentUser = {
  activeCharacter: CharacterSummary | null;
  /** Google accounts have no login or password, and their address comes from Google */
  authProvider: AuthProvider;
  /** Reason shown to a banned user; `null` for accounts in good standing */
  ban: { bannedAt: string; reason: string } | null;
  email: string | null;
  /** Guild that the active character is a member of, so `null` until its card is approved */
  guildId: string | null;
  id: string;
  login: string | null;
  /** New address waiting for a click in the link sent to it */
  pendingEmail: string | null;
  permissions: PermissionKey[];
  /** Permissions taken away from the whole account, with the reason for its owner */
  restrictions: Restriction[];
};
