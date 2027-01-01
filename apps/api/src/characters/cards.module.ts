import { Module } from '@nestjs/common';

import { FilesModule } from '../files/files.module';
import { GuildsModule } from '../guilds/guilds.module';
import { PermissionsModule } from '../permissions/permissions.module';
import { CardReviewsController } from './card-reviews.controller';
import { CardReviewsService } from './card-reviews.service';
import { CardsController } from './cards.controller';
import { CardsService } from './cards.service';
import { CharactersModule } from './characters.module';
import { PdService } from './pd.service';

/** Apart from CharactersModule, because a card needs guilds and guilds need characters */
@Module({
  controllers: [CardReviewsController, CardsController],
  imports: [CharactersModule, FilesModule, GuildsModule, PermissionsModule],
  providers: [CardReviewsService, CardsService, PdService],
})
export class CardsModule {}
