import { Module } from '@nestjs/common';

import { FilesModule } from '../files/files.module';
import { GuildsController } from './guilds.controller';
import { GuildsService } from './guilds.service';

@Module({
  controllers: [GuildsController],
  imports: [FilesModule],
  providers: [GuildsService],
})
export class GuildsModule {}
