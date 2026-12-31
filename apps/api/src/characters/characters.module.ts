import { Module } from '@nestjs/common';

import { PermissionsModule } from '../permissions/permissions.module';
import { UsersModule } from '../users/users.module';
import { ActiveCharacterController } from './active-character.controller';
import { CharactersController } from './characters.controller';
import { CharactersService } from './characters.service';
import { ProfilesController } from './profiles.controller';

@Module({
  controllers: [ActiveCharacterController, CharactersController, ProfilesController],
  exports: [CharactersService],
  imports: [PermissionsModule, UsersModule],
  providers: [CharactersService],
})
export class CharactersModule {}
