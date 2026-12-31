import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';

import type { Env } from './config/env.schema';

/** HTTP settings shared by the real server and the integration tests */
export const configureApp = (app: NestExpressApplication) => {
  const config = app.get<ConfigService<Env, true>>(ConfigService);

  app.disable('x-powered-by');
  // Without it every client behind the reverse proxy would share one IP and one request limit
  app.set('trust proxy', config.get('TRUST_PROXY_HOPS', { infer: true }));
  app.enableCors({ credentials: true, origin: config.get('WEB_URL', { infer: true }) });
  app.enableShutdownHooks();
};
