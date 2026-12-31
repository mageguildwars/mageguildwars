import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  UploadedFile,
} from '@nestjs/common';

import {
  type CurrentUser,
  GUILD_CREST_FILE_FIELD,
  type GuildInput,
  guildSchema,
} from '@mageguildwars/contracts';

import { Reader } from '../auth/request-auth';
import { UuidParam } from '../common/uuid-param';
import { ImageUpload, type UploadedImage } from '../files/image-upload';
import { Public, RequirePermission } from '../permissions/decorators';
import { GuildsService } from './guilds.service';

@Controller('guilds')
export class GuildsController {
  constructor(private readonly guilds: GuildsService) {}

  @Get()
  @Public()
  list() {
    return this.guilds.list();
  }

  @Get(':id')
  @Public()
  get(@Reader() reader: CurrentUser | null, @UuidParam('id') id: string) {
    return this.guilds.getDetails(id, reader);
  }

  @Get(':id/source')
  @RequirePermission('guild.manage')
  getSource(@UuidParam('id') id: string) {
    return this.guilds.getSource(id);
  }

  @ImageUpload(GUILD_CREST_FILE_FIELD)
  @Post()
  @RequirePermission('guild.manage')
  create(
    @Body({ schema: guildSchema }) input: GuildInput,
    @UploadedFile() crestFile?: UploadedImage,
  ) {
    return this.guilds.create(input, crestFile);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @ImageUpload(GUILD_CREST_FILE_FIELD)
  @Put(':id')
  @RequirePermission('guild.manage')
  async update(
    @UuidParam('id') id: string,
    @Body({ schema: guildSchema }) input: GuildInput,
    @UploadedFile() crestFile?: UploadedImage,
  ) {
    await this.guilds.update(id, input, crestFile);
  }
}
