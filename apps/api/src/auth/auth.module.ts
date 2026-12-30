import { Module } from '@nestjs/common';

import { CharactersModule } from '../characters/characters.module';
import { MailModule } from '../mail/mail.module';
import { PermissionsModule } from '../permissions/permissions.module';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { CleanupService } from './cleanup.service';
import { CurrentUserService } from './current-user.service';
import { EmailTokensService } from './email-tokens.service';
import { SessionsService } from './sessions.service';

@Module({
  controllers: [AuthController],
  exports: [CurrentUserService, SessionsService],
  imports: [CharactersModule, MailModule, PermissionsModule, UsersModule],
  providers: [AuthService, CleanupService, CurrentUserService, EmailTokensService, SessionsService],
})
export class AuthModule {}
