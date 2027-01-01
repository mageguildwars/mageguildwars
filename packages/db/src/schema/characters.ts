import { sql } from 'drizzle-orm';
import {
  type AnyPgColumn,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

import { guilds } from './guilds.js';
import { roles } from './permissions.js';
import { users } from './users.js';

export const characterStatus = pgEnum('character_status', [
  'draft',
  'pending',
  'approved',
  'rejected',
  'story_approved',
  'final_pending',
]);

export const characters = pgTable(
  'characters',
  {
    appearance: text('appearance'),
    /** Address of a link or a path of an uploaded file */
    avatar: text('avatar'),
    backstory: text('backstory'),
    birthDate: text('birth_date'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
    firstName: text('first_name').notNull(),
    /** In force only while the card is approved */
    guildId: uuid('guild_id').references(() => guilds.id),
    guildTitle: text('guild_title'),
    id: uuid('id').primaryKey().defaultRandom(),
    lastName: text('last_name'),
    origin: text('origin'),
    /** Both are a saved result of `pd_transactions` */
    pdAvailable: integer('pd_available').notNull().default(0),
    pdTotal: integer('pd_total').notNull().default(0),
    personality: text('personality'),
    /** Stays until the same stage is approved */
    rejectionReason: text('rejection_reason'),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    reviewedBy: uuid('reviewed_by').references((): AnyPgColumn => users.id),
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id),
    signature: text('signature'),
    status: characterStatus('status').notNull().default('draft'),
    submittedAt: timestamp('submitted_at', { withTimezone: true }),
    trivia: text('trivia'),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    userId: uuid('user_id')
      .notNull()
      .references((): AnyPgColumn => users.id),
  },
  (table) => [
    // Deleting a character frees its name
    uniqueIndex('characters_first_name_lower_unique')
      .on(sql`lower(${table.firstName})`)
      .where(sql`${table.deletedAt} is null`),
    index('characters_guild_id_index').on(table.guildId),
    index('characters_user_id_index').on(table.userId),
    check(
      'characters_rejection_reason_required',
      sql`${table.status} <> 'rejected' or ${table.rejectionReason} is not null`,
    ),
    check(
      'characters_submitted_at_required',
      // As text, because a migration cannot use an enum value that the same transaction has added
      sql`${table.status}::text not in ('pending', 'final_pending') or ${table.submittedAt} is not null`,
    ),
    check('characters_pd_not_negative', sql`${table.pdAvailable} >= 0 and ${table.pdTotal} >= 0`),
  ],
);
