import { Module } from '@nestjs/common';

import { CharactersModule } from '../characters/characters.module';
import { FilesModule } from '../files/files.module';
import { GuildsController } from './guilds.controller';
import { GuildsService } from './guilds.service';
import { MentionsService } from './mentions.service';

@Module({
  controllers: [GuildsController],
  exports: [GuildsService, MentionsService],
  imports: [CharactersModule, FilesModule],
  providers: [GuildsService, MentionsService],
})
export class GuildsModule {}
