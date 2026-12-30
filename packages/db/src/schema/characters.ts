import { sql } from 'drizzle-orm';
import {
  type AnyPgColumn,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

import { roles } from './permissions.js';
import { users } from './users.js';

export const characterStatus = pgEnum('character_status', [
  'draft',
  'pending',
  'approved',
  'rejected',
]);

export const characters = pgTable(
  'characters',
  {
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
    firstName: text('first_name').notNull(),
    id: uuid('id').primaryKey().defaultRandom(),
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id),
    status: characterStatus('status').notNull().default('draft'),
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
    index('characters_user_id_index').on(table.userId),
  ],
);
