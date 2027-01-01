import { Body, Controller, Get, HttpCode, HttpStatus, Put, UploadedFile } from '@nestjs/common';

import {
  CHARACTER_AVATAR_FILE_FIELD,
  type CharacterCardInput,
  characterCardSchema,
  type CurrentUser,
} from '@mageguildwars/contracts';

import { Reader, SignedInUser } from '../auth/request-auth';
import { UuidParam } from '../common/uuid-param';
import { ImageUpload, type UploadedImage } from '../files/image-upload';
import { Public } from '../permissions/decorators';
import { CardsService } from './cards.service';

/** Without a required permission: which one is needed depends on the card, so the service decides */
@Controller('characters/:id')
export class CardsController {
  constructor(private readonly cards: CardsService) {}

  /** Not at `/characters/:id`, which would also catch `/characters/mine` */
  @Get('card')
  @Public()
  getCard(@Reader() reader: CurrentUser | null, @UuidParam('id') id: string) {
    return this.cards.getCard(reader, id);
  }

  @Get('source')
  getSource(@SignedInUser() actor: CurrentUser, @UuidParam('id') id: string) {
    return this.cards.getSource(actor, id);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @ImageUpload(CHARACTER_AVATAR_FILE_FIELD)
  @Put()
  async update(
    @SignedInUser() actor: CurrentUser,
    @UuidParam('id') id: string,
    @Body({ schema: characterCardSchema }) input: CharacterCardInput,
    @UploadedFile() avatarFile?: UploadedImage,
  ) {
    await this.cards.update(actor, id, input, avatarFile);
  }
}
