import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport } from 'nodemailer';

import type { Env } from '../config/env.schema';
import { MAIL_TRANSPORT, MailService } from './mail.service';

@Module({
  exports: [MailService],
  providers: [
    {
      inject: [ConfigService],
      provide: MAIL_TRANSPORT,
      useFactory: (config: ConfigService<Env, true>) => {
        const user = config.get('SMTP_USER', { infer: true });
        const pass = config.get('SMTP_PASSWORD', { infer: true });

        return createTransport({
          auth: user && pass ? { pass, user } : undefined,
          host: config.get('SMTP_HOST', { infer: true }),
          port: config.get('SMTP_PORT', { infer: true }),
          secure: config.get('SMTP_SECURE', { infer: true }),
        });
      },
    },
    MailService,
  ],
})
export class MailModule {}
