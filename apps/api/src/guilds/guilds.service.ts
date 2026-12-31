import { HttpStatus, Inject, Injectable } from '@nestjs/common';

import {
  getBbCodeExcerpt,
  GUILD_EXCERPT_LENGTH,
  type GuildDetails,
  type GuildInput,
  type GuildSource,
  type GuildSummary,
  listHiddenFragments,
  parseBbCode,
  redactBbCode,
} from '@mageguildwars/contracts';
import { type Database, eq, guilds, inArray } from '@mageguildwars/db';

import { ApiException } from '../common/api.exception';
import { canSeeFragment, type ContentReader } from '../common/hidden-content';
import { DRIZZLE } from '../database/database.module';
import { getUniqueViolation } from '../database/unique-violation';
import { FilesService } from '../files/files.service';
import type { UploadedImage } from '../files/image-upload';

type Guild = typeof guilds.$inferSelect;

const toBase = ({ crest, headquarters, id, name }: Guild) => ({ crest, headquarters, id, name });

const createFieldError = (field: keyof GuildInput, message: string) =>
  new ApiException(HttpStatus.BAD_REQUEST, 'VALIDATION_FAILED', message, { [field]: message });

const createNotFoundError = () =>
  new ApiException(HttpStatus.NOT_FOUND, 'NOT_FOUND', 'Nie znaleziono tej gildii.');

const withNameConflict = async <T>(save: () => Promise<T>): Promise<T> => {
  try {
    return await save();
  } catch (error) {
    if (getUniqueViolation(error) !== 'guilds_name_lower_unique') {
      throw error;
    }

    const message = 'Gildia o tej nazwie już istnieje.';
    throw new ApiException(HttpStatus.CONFLICT, 'NAME_TAKEN', message, { name: message });
  }
};

@Injectable()
export class GuildsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly files: FilesService,
  ) {}

  async list(): Promise<GuildSummary[]> {
    const rows = await this.db.select().from(guilds);

    return rows
      .map((guild) => ({
        ...toBase(guild),
        excerpt: getBbCodeExcerpt(parseBbCode(guild.description).nodes, GUILD_EXCERPT_LENGTH),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'pl'));
  }

  async getDetails(id: string, reader: ContentReader): Promise<GuildDetails> {
    const guild = await this.find(id);
    const { nodes } = parseBbCode(guild.description);

    return {
      ...toBase(guild),
      description: redactBbCode(nodes, (fragment) => canSeeFragment(fragment, reader)),
    };
  }

  async getSource(id: string): Promise<GuildSource> {
    const guild = await this.find(id);

    return { ...toBase(guild), description: guild.description };
  }

  async create(input: GuildInput, crestFile?: UploadedImage): Promise<{ id: string }> {
    if (!crestFile && !input.crest) {
      throw createFieldError('crest', 'Dodaj herb: podaj link albo wgraj plik.');
    }

    await this.assertMentionedGuildsExist(input.description);

    return this.withUploadedCrest(crestFile, async (uploaded) => {
      const [guild] = await this.db
        .insert(guilds)
        .values({ ...input, crest: uploaded ?? input.crest })
        .returning({ id: guilds.id });

      return guild!;
    });
  }

  async update(id: string, input: GuildInput, crestFile?: UploadedImage) {
    await this.assertMentionedGuildsExist(input.description);

    const replacedCrest = await this.withUploadedCrest(crestFile, (uploaded) =>
      this.db.transaction(async (tx) => {
        // Locked, so that two edits at once cannot both replace the same file and lose track of one
        const [current] = await tx.select().from(guilds).where(eq(guilds.id, id)).for('update');

        if (!current) {
          throw createNotFoundError();
        }

        const crest = uploaded ?? (input.crest || current.crest);
        await tx
          .update(guilds)
          .set({ ...input, crest })
          .where(eq(guilds.id, id));

        return crest === current.crest ? null : current.crest;
      }),
    );

    if (replacedCrest) {
      await this.files.removeImage(replacedCrest);
    }
  }

  /** Saves the file first and takes it back when the guild cannot be saved */
  private async withUploadedCrest<T>(
    crestFile: undefined | UploadedImage,
    save: (uploaded: string | undefined) => Promise<T>,
  ): Promise<T> {
    const uploaded = crestFile && (await this.files.saveImage(crestFile, 'crest'));

    try {
      return await withNameConflict(() => save(uploaded));
    } catch (error) {
      if (uploaded) {
        await this.files.removeImage(uploaded);
      }

      throw error;
    }
  }

  private async assertMentionedGuildsExist(text: string) {
    const ids = new Set(
      listHiddenFragments(parseBbCode(text).nodes)
        .filter(({ tag }) => tag === 'gildia')
        .flatMap(({ audience }) => audience),
    );
    const known = await this.db.$count(guilds, inArray(guilds.id, [...ids]));

    if (known < ids.size) {
      throw createFieldError(
        'description',
        'Znacznik [gildia] wskazuje gildię, która nie istnieje.',
      );
    }
  }

  private async find(id: string): Promise<Guild> {
    const [guild] = await this.db.select().from(guilds).where(eq(guilds.id, id));

    if (!guild) {
      throw createNotFoundError();
    }

    return guild;
  }
}
