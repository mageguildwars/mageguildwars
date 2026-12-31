import { sql } from 'drizzle-orm';
import { pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

export const guilds = pgTable(
  'guilds',
  {
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    /** Address of a link or a path of an uploaded file */
    crest: text('crest').notNull(),
    description: text('description').notNull(),
    headquarters: text('headquarters'),
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [uniqueIndex('guilds_name_lower_unique').on(sql`lower(${table.name})`)],
);
