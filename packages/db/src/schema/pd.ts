import { sql } from 'drizzle-orm';
import { index, integer, pgEnum, pgTable, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

import { characters } from './characters.js';
import { users } from './users.js';

export const pdTransactionType = pgEnum('pd_transaction_type', [
  'starting',
  'grant',
  'purchase',
  'refund',
  'correction',
]);

/** Entries are never changed: a mistake is corrected by a new one */
export const pdTransactions = pgTable(
  'pd_transactions',
  {
    actorCharacterId: uuid('actor_character_id')
      .notNull()
      .references(() => characters.id),
    actorUserId: uuid('actor_user_id')
      .notNull()
      .references(() => users.id),
    /** Change of `pd_available` */
    amount: integer('amount').notNull(),
    characterId: uuid('character_id')
      .notNull()
      .references(() => characters.id),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    id: uuid('id').primaryKey().defaultRandom(),
    type: pdTransactionType('type').notNull(),
  },
  (table) => [
    index('pd_transactions_character_id_index').on(table.characterId),
    uniqueIndex('pd_transactions_starting_unique')
      .on(table.characterId)
      .where(sql`${table.type} = 'starting'`),
  ],
);
