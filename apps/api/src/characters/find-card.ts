import { and, characters, eq, isNull } from '@mageguildwars/db';

import type { DbExecutor } from '../database/database.module';

export type Character = typeof characters.$inferSelect;

const selectCard = (db: DbExecutor, id: string) =>
  db
    .select()
    .from(characters)
    .where(and(eq(characters.id, id), isNull(characters.deletedAt)));

export const findCard = async (db: DbExecutor, id: string): Promise<Character | undefined> =>
  (await selectCard(db, id))[0];

/** For a change that depends on the state of the card; use only inside a transaction */
export const lockCard = async (tx: DbExecutor, id: string): Promise<Character | undefined> =>
  (await selectCard(tx, id).for('update'))[0];
