import { INestApplicationContext, Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../app.module';

/** Runs a one-off command with the application services, without starting the HTTP server */
export const runCommand = async (
  name: string,
  command: (app: INestApplicationContext) => Promise<string>,
) => {
  const logger = new Logger(name);
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'log'] });

  try {
    logger.log(await command(app));
  } catch (error) {
    logger.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await app.close();
  }
};
