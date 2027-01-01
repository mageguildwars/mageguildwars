import { Module } from '@nestjs/common';

import { PermissionsModule } from '../permissions/permissions.module';
import { UsersModule } from '../users/users.module';
import { ActiveCharacterController } from './active-character.controller';
import { CharactersController } from './characters.controller';
import { CharactersService } from './characters.service';
import { ProfilesController } from './profiles.controller';
import { TitlesController } from './titles.controller';
import { TitlesService } from './titles.service';

@Module({
  controllers: [
    ActiveCharacterController,
    CharactersController,
    ProfilesController,
    TitlesController,
  ],
  exports: [CharactersService, TitlesService],
  imports: [PermissionsModule, UsersModule],
  providers: [CharactersService, TitlesService],
})
export class CharactersModule {}
