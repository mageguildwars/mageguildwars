import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_PIPE } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { AuthModule } from './auth/auth.module';
import { SessionGuard } from './auth/session.guard';
import { CardsModule } from './characters/cards.module';
import { CharactersModule } from './characters/characters.module';
import { ApiExceptionFilter } from './common/api-exception.filter';
import { OriginGuard } from './common/origin.guard';
import { THROTTLER_OPTIONS } from './common/throttling';
import { createValidationPipe } from './common/validation.pipe';
import { getEnvFileName, validateEnv } from './config/env.schema';
import { DatabaseModule } from './database/database.module';
import { GuildsModule } from './guilds/guilds.module';
import { HealthController } from './health/health.controller';
import { ModerationModule } from './moderation/moderation.module';
import { PermissionGuard } from './permissions/permission.guard';
import { PermissionsModule } from './permissions/permissions.module';
import { UsersModule } from './users/users.module';

@Module({
  controllers: [HealthController],
  imports: [
    ConfigModule.forRoot({
      cache: true,
      envFilePath: getEnvFileName(process.env.NODE_ENV),
      isGlobal: true,
      validate: validateEnv,
    }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot(THROTTLER_OPTIONS),
    AuthModule,
    CardsModule,
    CharactersModule,
    DatabaseModule,
    GuildsModule,
    ModerationModule,
    PermissionsModule,
    UsersModule,
  ],
  providers: [
    { provide: APP_FILTER, useClass: ApiExceptionFilter },
    { provide: APP_PIPE, useFactory: createValidationPipe },
    // Guards run in this order: cheap rejections first, then the session, then its permissions
    { provide: APP_GUARD, useClass: OriginGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: SessionGuard },
    { provide: APP_GUARD, useClass: PermissionGuard },
  ],
})
export class AppModule {}
