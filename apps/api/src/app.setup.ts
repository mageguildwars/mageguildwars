import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Response } from 'express';

import { FILES_PATH } from '@mageguildwars/contracts';

import type { Env } from './config/env.schema';
import { getUploadsDir } from './files/uploads-dir';

/** HTTP settings shared by the real server and the integration tests */
export const configureApp = (app: NestExpressApplication) => {
  const config = app.get<ConfigService<Env, true>>(ConfigService);

  app.disable('x-powered-by');
  // Without it every client behind the reverse proxy would share one IP and one request limit
  app.set('trust proxy', config.get('TRUST_PROXY_HOPS', { infer: true }));
  app.enableCors({ credentials: true, origin: config.get('WEB_URL', { infer: true }) });
  // Served before the guards: an image needs no session and must not use up the request limit
  app.useStaticAssets(getUploadsDir(config), {
    immutable: true,
    index: false,
    maxAge: '1y',
    prefix: FILES_PATH,
    redirect: false,
    setHeaders: (response: Response) => response.setHeader('X-Content-Type-Options', 'nosniff'),
  });
  app.enableShutdownHooks();
};
