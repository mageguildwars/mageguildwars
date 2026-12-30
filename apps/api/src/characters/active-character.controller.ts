import { Body, Controller, HttpCode, HttpStatus, Put } from '@nestjs/common';

import { type SetActiveCharacterInput, setActiveCharacterSchema } from '@mageguildwars/contracts';

import { UserId } from '../auth/request-auth';
import { CharactersService } from './characters.service';

@Controller('users/me/active-character')
export class ActiveCharacterController {
  constructor(private readonly characters: CharactersService) {}

  @HttpCode(HttpStatus.NO_CONTENT)
  @Put()
  async set(
    @UserId() userId: string,
    @Body({ schema: setActiveCharacterSchema }) { characterId }: SetActiveCharacterInput,
  ) {
    await this.characters.setActive(userId, characterId);
  }
}
