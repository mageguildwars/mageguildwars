import { sql } from 'drizzle-orm';
import {
  index,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

import { characters } from './characters.js';
import { users } from './users.js';

export const titles = pgTable(
  'titles',
  {
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    description: text('description').notNull(),
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
  },
  (table) => [uniqueIndex('titles_name_lower_unique').on(sql`lower(${table.name})`)],
);

export const characterTitles = pgTable(
  'character_titles',
  {
    assignedAt: timestamp('assigned_at', { withTimezone: true }).notNull().defaultNow(),
    assignedBy: uuid('assigned_by')
      .notNull()
      .references(() => users.id),
    characterId: uuid('character_id')
      .notNull()
      .references(() => characters.id),
    titleId: uuid('title_id')
      .notNull()
      .references(() => titles.id, { onDelete: 'cascade' }),
  },
  (table) => [
    primaryKey({ columns: [table.characterId, table.titleId] }),
    index('character_titles_title_id_index').on(table.titleId),
  ],
);
