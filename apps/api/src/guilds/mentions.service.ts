import { HttpStatus, Inject, Injectable } from '@nestjs/common';

import { type HiddenTag, listHiddenFragments, parseBbCode } from '@mageguildwars/contracts';
import { type Database, guilds, inArray } from '@mageguildwars/db';

import { CharactersService } from '../characters/characters.service';
import { ApiException } from '../common/api.exception';
import { DRIZZLE } from '../database/database.module';

const CHARACTER_MESSAGE = 'Znacznik [dla] wskazuje postać, która nie istnieje.';
const GUILD_MESSAGE = 'Znacznik [gildia] wskazuje gildię, która nie istnieje.';

/** Checks whom `[dla=…]` and `[gildia=…]` point at */
@Injectable()
export class MentionsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly characters: CharactersService,
  ) {}

  /** Takes texts keyed by the form field that shows the error */
  async assertExist(texts: Record<string, null | string | undefined>) {
    const mentions = Object.entries(texts).map(([field, text]) => {
      const fragments = listHiddenFragments(parseBbCode(text ?? '').nodes);
      const listIds = (wanted: HiddenTag) =>
        fragments.filter(({ tag }) => tag === wanted).flatMap(({ audience }) => audience);

      return { characterIds: listIds('dla'), field, guildIds: listIds('gildia') };
    });

    const [names, knownGuilds] = await Promise.all([
      this.characters.findNames(mentions.flatMap(({ characterIds }) => characterIds)),
      this.db
        .select({ id: guilds.id })
        .from(guilds)
        .where(
          inArray(
            guilds.id,
            mentions.flatMap(({ guildIds }) => guildIds),
          ),
        ),
    ]);
    const known = new Set([...knownGuilds, ...names].map(({ id }) => id));
    const errors: Record<string, string> = {};

    for (const { characterIds, field, guildIds } of mentions) {
      if (!guildIds.every((id) => known.has(id))) {
        errors[field] = GUILD_MESSAGE;
      } else if (!characterIds.every((id) => known.has(id))) {
        errors[field] = CHARACTER_MESSAGE;
      }
    }

    const [message] = Object.values(errors);

    if (message) {
      throw new ApiException(HttpStatus.BAD_REQUEST, 'VALIDATION_FAILED', message, errors);
    }
  }
}
