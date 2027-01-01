import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Post, Put } from '@nestjs/common';

import { type TitleInput, titleSchema } from '@mageguildwars/contracts';

import { UserId } from '../auth/request-auth';
import { UuidParam } from '../common/uuid-param';
import { RequirePermission } from '../permissions/decorators';
import { TitlesService } from './titles.service';

@Controller('titles')
export class TitlesController {
  constructor(private readonly titles: TitlesService) {}

  @Get()
  @RequirePermission('title.manage')
  list() {
    return this.titles.list();
  }

  @Get(':id')
  @RequirePermission('title.manage')
  get(@UuidParam('id') id: string) {
    return this.titles.getDetails(id);
  }

  @Post()
  @RequirePermission('title.manage')
  create(@Body({ schema: titleSchema }) input: TitleInput) {
    return this.titles.create(input);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Put(':id')
  @RequirePermission('title.manage')
  async update(@UuidParam('id') id: string, @Body({ schema: titleSchema }) input: TitleInput) {
    await this.titles.update(id, input);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission('title.manage')
  async remove(@UuidParam('id') id: string) {
    await this.titles.remove(id);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Put(':id/characters/:characterId')
  @RequirePermission('title.manage')
  async assign(
    @UserId() userId: string,
    @UuidParam('id') id: string,
    @UuidParam('characterId') characterId: string,
  ) {
    await this.titles.assign(id, characterId, userId);
  }

  @Delete(':id/characters/:characterId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission('title.manage')
  async takeAway(@UuidParam('id') id: string, @UuidParam('characterId') characterId: string) {
    await this.titles.takeAway(id, characterId);
  }
}
