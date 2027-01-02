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
  CHARACTER_AVATAR_FILE_FIELD,
  type CharacterCardInput,
  characterCardSchema,
  type CreateCharacterInput,
  createCharacterSchema,
  type CurrentUser,
} from '@mageguildwars/contracts';

import { Reader, SignedInUser, UserId } from '../auth/request-auth';
import { UuidParam } from '../common/uuid-param';
import { ImageUpload, type UploadedImage } from '../files/image-upload';
import { Public, RequirePermission } from '../permissions/decorators';
import { CardsService } from './cards.service';

/** Which permission is needed for an existing card depends on its state, so the service decides */
@Controller('characters')
export class CardsController {
  constructor(private readonly cards: CardsService) {}

  /** Here and not in CharactersController, because a new character needs a guild */
  @Post()
  @RequirePermission('character.create')
  create(
    @UserId() userId: string,
    @Body({ schema: createCharacterSchema }) input: CreateCharacterInput,
  ) {
    return this.cards.create(userId, input);
  }

  /** Not at `/characters/:id`, which would also catch `/characters/mine` */
  @Get(':id/card')
  @Public()
  getCard(@Reader() reader: CurrentUser | null, @UuidParam('id') id: string) {
    return this.cards.getCard(reader, id);
  }

  @Get(':id/source')
  getSource(@SignedInUser() actor: CurrentUser, @UuidParam('id') id: string) {
    return this.cards.getSource(actor, id);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @ImageUpload(CHARACTER_AVATAR_FILE_FIELD)
  @Put(':id')
  async update(
    @SignedInUser() actor: CurrentUser,
    @UuidParam('id') id: string,
    @Body({ schema: characterCardSchema }) input: CharacterCardInput,
    @UploadedFile() avatarFile?: UploadedImage,
  ) {
    await this.cards.update(actor, id, input, avatarFile);
  }
}
