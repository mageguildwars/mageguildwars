import { resolve } from 'node:path';

import type { ConfigService } from '@nestjs/config';

import type { Env } from '../config/env.schema';

export const getUploadsDir = (config: ConfigService<Env, true>) =>
  resolve(config.get('UPLOADS_DIR', { infer: true }));
