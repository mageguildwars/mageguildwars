import { Global, Inject, Module, type OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { createDb, type DatabaseConnection } from '@mageguildwars/db';

import type { Env } from '../config/env.schema';

export const DRIZZLE = Symbol('DRIZZLE');

const DATABASE_CONNECTION = Symbol('DATABASE_CONNECTION');

@Global()
@Module({
  exports: [DRIZZLE],
  providers: [
    {
      inject: [ConfigService],
      provide: DATABASE_CONNECTION,
      useFactory: (config: ConfigService<Env, true>) =>
        createDb(config.get('DATABASE_URL', { infer: true })),
    },
    {
      inject: [DATABASE_CONNECTION],
      provide: DRIZZLE,
      useFactory: ({ db }: DatabaseConnection) => db,
    },
  ],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(DATABASE_CONNECTION) private readonly connection: DatabaseConnection) {}

  async onApplicationShutdown() {
    await this.connection.pool.end();
  }
}
