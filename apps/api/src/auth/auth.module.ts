import { Module } from '@nestjs/common';

import { CharactersModule } from '../characters/characters.module';
import { MailModule } from '../mail/mail.module';
import { PermissionsModule } from '../permissions/permissions.module';
import { UsersModule } from '../users/users.module';
import { AccountController } from './account.controller';
import { AccountService } from './account.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { CleanupService } from './cleanup.service';
import { CurrentUserService } from './current-user.service';
import { EmailTokensService } from './email-tokens.service';
import { GoogleClient } from './google-client';
import { GoogleController } from './google.controller';
import { GoogleService } from './google.service';
import { SessionsService } from './sessions.service';

@Module({
  controllers: [AccountController, AuthController, GoogleController],
  exports: [AccountService, CurrentUserService, EmailTokensService, SessionsService],
  imports: [CharactersModule, MailModule, PermissionsModule, UsersModule],
  providers: [
    AccountService,
    AuthService,
    CleanupService,
    CurrentUserService,
    EmailTokensService,
    GoogleClient,
    GoogleService,
    SessionsService,
  ],
})
export class AuthModule {}
