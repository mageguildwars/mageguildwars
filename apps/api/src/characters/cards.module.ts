import { Module } from '@nestjs/common';

import { FilesModule } from '../files/files.module';
import { GuildsModule } from '../guilds/guilds.module';
import { PermissionsModule } from '../permissions/permissions.module';
import { CardsController } from './cards.controller';
import { CardsService } from './cards.service';

/** Apart from CharactersModule, because a card needs guilds and guilds need characters */
@Module({
  controllers: [CardsController],
  imports: [FilesModule, GuildsModule, PermissionsModule],
  providers: [CardsService],
})
export class CardsModule {}
