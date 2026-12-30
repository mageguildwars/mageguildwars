import { sql } from 'drizzle-orm';
import {
  type AnyPgColumn,
  boolean,
  check,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

import { characters } from './characters.js';

export const authProvider = pgEnum('auth_provider', ['local', 'google']);

export const users = pgTable(
  'users',
  {
    // Lazy reference: users and characters point at each other
    activeCharacterId: uuid('active_character_id').references((): AnyPgColumn => characters.id),
    appNotifications: boolean('app_notifications').notNull().default(true),
    authProvider: authProvider('auth_provider').notNull(),
    bannedAt: timestamp('banned_at', { withTimezone: true }),
    bannedBy: uuid('banned_by').references((): AnyPgColumn => users.id),
    banReason: text('ban_reason'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
    discordNotifications: boolean('discord_notifications').notNull().default(false),
    email: text('email').unique(),
    emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true }),
    googleId: text('google_id').unique(),
    id: uuid('id').primaryKey().defaultRandom(),
    login: text('login'),
    password: text('password'),
    pendingEmail: text('pending_email'),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex('users_login_lower_unique').on(sql`lower(${table.login})`),
    check('users_email_lowercase', sql`${table.email} = lower(${table.email})`),
    check(
      'users_ban_reason_required',
      sql`${table.bannedAt} is null or ${table.banReason} is not null`,
    ),
  ],
);
