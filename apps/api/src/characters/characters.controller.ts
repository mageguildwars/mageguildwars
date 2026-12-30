import { Body, Controller, Get, Post } from '@nestjs/common';

import { type CreateCharacterInput, createCharacterSchema } from '@mageguildwars/contracts';

import { UserId } from '../auth/request-auth';
import { RequirePermission } from '../permissions/decorators';
import { CharactersService } from './characters.service';

@Controller('characters')
export class CharactersController {
  constructor(private readonly characters: CharactersService) {}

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
