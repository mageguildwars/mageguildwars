import { z } from 'zod';

import type { AuthProvider } from './auth.js';
import { characterNameSchema, type CharacterSummary } from './character.js';
import {
  type PermissionKey,
  RESTRICTABLE_PERMISSIONS,
  type RoleKey,
  STAFF_ROLE_KEYS,
} from './permissions.js';

export const ACCOUNTS_PAGE_SIZE = 20;

export type Restriction = { createdAt: string; permission: PermissionKey; reason: string };

/** An account as seen by moderation, with every character that is not deleted */
export type AccountSummary = {
  characters: CharacterSummary[];
  email: string | null;
  id: string;
  isBanned: boolean;
  isEmailVerified: boolean;
  isRestricted: boolean;
  login: string | null;
  /** The highest role among the characters */
  rank: RoleKey;
};

export type AccountList = { accounts: AccountSummary[]; total: number };

export type AccountDetails = {
  authProvider: AuthProvider;
  ban: { bannedAt: string; reason: string } | null;
  characters: CharacterSummary[];
  createdAt: string;
  email: string | null;
  id: string;
  isEmailVerified: boolean;
  login: string | null;
  pendingEmail: string | null;
  rank: RoleKey;
  restrictions: Restriction[];
};

export const accountListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  search: z.string().trim().max(254, 'Szukany tekst jest za długi.').default(''),
});

export type AccountListQuery = z.infer<typeof accountListQuerySchema>;

/** Shared by bans and restrictions; the owner of the account sees the reason */
export const moderationReasonSchema = z.object({
  reason: z.string().trim().min(1, 'Podaj powód.').max(500, 'Powód może mieć najwyżej 500 znaków.'),
});

export type ModerationReasonInput = z.infer<typeof moderationReasonSchema>;

export const restrictablePermissionSchema = z.enum(
  RESTRICTABLE_PERMISSIONS,
  'Wybierz uprawnienie.',
);

export const restrictionSchema = moderationReasonSchema.extend({
  permission: restrictablePermissionSchema,
});

export type RestrictionInput = z.infer<typeof restrictionSchema>;

const staffRoleSchema = z.enum(STAFF_ROLE_KEYS, 'Wybierz rolę.');

export const createStaffProfileSchema = z.object({
  firstName: characterNameSchema,
  role: staffRoleSchema,
});

export type CreateStaffProfileInput = z.infer<typeof createStaffProfileSchema>;

export const changeStaffRoleSchema = z.object({ role: staffRoleSchema });

export type ChangeStaffRoleInput = z.infer<typeof changeStaffRoleSchema>;
