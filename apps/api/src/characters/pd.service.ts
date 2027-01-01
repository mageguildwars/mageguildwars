import { Injectable } from '@nestjs/common';

import type { CurrentUser } from '@mageguildwars/contracts';
import { characters, eq, pdTransactions, sql } from '@mageguildwars/db';

import type { DbExecutor } from '../database/database.module';

/** PD and their history: docs/data-model/pd.md */
@Injectable()
export class PdService {
  /** Given once, with the approval of the story; 0 also leaves an entry */
  async grantStarting(
    tx: DbExecutor,
    { activeCharacter, id: actorUserId }: CurrentUser,
    { amount, characterId }: { amount: number; characterId: string },
  ) {
    if (!activeCharacter) {
      throw new Error('PD were granted without an active character');
    }

    await tx.insert(pdTransactions).values({
      actorCharacterId: activeCharacter.id,
      actorUserId,
      amount,
      characterId,
      type: 'starting',
    });
    await tx
      .update(characters)
      .set({
        pdAvailable: sql`${characters.pdAvailable} + ${amount}`,
        pdTotal: sql`${characters.pdTotal} + ${amount}`,
      })
      .where(eq(characters.id, characterId));
  }
}
