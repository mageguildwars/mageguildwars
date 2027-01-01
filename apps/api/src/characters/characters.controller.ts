import { Body, Controller, Get, Post, Query } from '@nestjs/common';

import {
  type CharacterNamesQuery,
  characterNamesSchema,
  type CharacterSearchQuery,
  characterSearchSchema,
  type CreateCharacterInput,
  createCharacterSchema,
} from '@mageguildwars/contracts';

import { UserId } from '../auth/request-auth';
import { RequirePermission } from '../permissions/decorators';
import { CharactersService } from './characters.service';

@Controller('characters')
export class CharactersController {
  constructor(private readonly characters: CharactersService) {}

  /** Approved characters to choose from, e.g. in `[dla=…]` */
  @Get()
  @RequirePermission('character.view.other')
  search(@Query({ schema: characterSearchSchema }) { search }: CharacterSearchQuery) {
    return this.characters.searchNames(search);
  }

  @Get('names')
  listNames(@Query({ schema: characterNamesSchema }) { ids }: CharacterNamesQuery) {
    return this.characters.findNames(ids);
  }

  @Get('mine')
  listMine(@UserId() userId: string) {
    return this.characters.listOwned(userId);
  }

  @RequirePermission('character.create')
  @Post()
  create(
    @UserId() userId: string,
    @Body({ schema: createCharacterSchema }) { firstName }: CreateCharacterInput,
  ) {
    return this.characters.createPlayer(userId, firstName);
  }
}
