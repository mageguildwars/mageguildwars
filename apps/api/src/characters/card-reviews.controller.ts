import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Put } from '@nestjs/common';

import {
  type CardApprovalInput,
  cardApprovalSchema,
  type CardRejectionInput,
  cardRejectionSchema,
  type CurrentUser,
  type StoryApprovalInput,
  storyApprovalSchema,
} from '@mageguildwars/contracts';

import { SignedInUser } from '../auth/request-auth';
import { UuidParam } from '../common/uuid-param';
import { RequirePermission } from '../permissions/decorators';
import { CardReviewsService } from './card-reviews.service';

@Controller('characters')
export class CardReviewsController {
  constructor(private readonly reviews: CardReviewsService) {}

  @Get('pending')
  @RequirePermission('character.approve')
  listPending(@SignedInUser() actor: CurrentUser) {
    return this.reviews.listPending(actor);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Put(':id/submission')
  @RequirePermission('character.edit.basic.own')
  async submit(@SignedInUser() actor: CurrentUser, @UuidParam('id') id: string) {
    await this.reviews.submit(actor, id);
  }

  @Delete(':id/submission')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission('character.edit.basic.own')
  async withdraw(@SignedInUser() actor: CurrentUser, @UuidParam('id') id: string) {
    await this.reviews.withdraw(actor, id);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Put(':id/story-approval')
  @RequirePermission('character.approve')
  async approveStory(
    @SignedInUser() actor: CurrentUser,
    @UuidParam('id') id: string,
    @Body({ schema: storyApprovalSchema }) input: StoryApprovalInput,
  ) {
    await this.reviews.approveStory(actor, id, input);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Put(':id/approval')
  @RequirePermission('character.approve')
  async approve(
    @SignedInUser() actor: CurrentUser,
    @UuidParam('id') id: string,
    @Body({ schema: cardApprovalSchema }) input: CardApprovalInput,
  ) {
    await this.reviews.approve(actor, id, input);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Put(':id/rejection')
  @RequirePermission('character.approve')
  async reject(
    @SignedInUser() actor: CurrentUser,
    @UuidParam('id') id: string,
    @Body({ schema: cardRejectionSchema }) input: CardRejectionInput,
  ) {
    await this.reviews.reject(actor, id, input);
  }
}
