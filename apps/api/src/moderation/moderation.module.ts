import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { CharactersModule } from '../characters/characters.module';
import { MailModule } from '../mail/mail.module';
import { PermissionsModule } from '../permissions/permissions.module';
import { UsersModule } from '../users/users.module';
import { ModerationController } from './moderation.controller';
import { ModerationService } from './moderation.service';

@Module({
  controllers: [ModerationController],
  imports: [AuthModule, CharactersModule, MailModule, PermissionsModule, UsersModule],
  providers: [ModerationService],
})
export class ModerationModule {}
