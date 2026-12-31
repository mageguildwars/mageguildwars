import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Transporter } from 'nodemailer';

import type { Env } from '../config/env.schema';
import {
  emailChangedMail,
  emailChangeMail,
  loginChangedMail,
  passwordResetMail,
  verificationMail,
} from './templates';

export const MAIL_TRANSPORT = Symbol('MAIL_TRANSPORT');

type Mail = { subject: string; text: string };

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    private readonly config: ConfigService<Env, true>,
    @Inject(MAIL_TRANSPORT) private readonly transport: Pick<Transporter, 'sendMail'>,
  ) {}

  sendVerification(to: string, token: string) {
    this.dispatch(to, verificationMail(this.link('/verify-email', token)));
  }

  sendPasswordReset(to: string, token: string) {
    this.dispatch(to, passwordResetMail(this.link('/reset-password', token)));
  }

  sendEmailChange(to: string, token: string) {
    this.dispatch(to, emailChangeMail(this.link('/confirm-email-change', token)));
  }

  sendEmailChanged(to: string) {
    this.dispatch(to, emailChangedMail());
  }

  sendLoginChanged(to: string, login: string) {
    this.dispatch(to, loginChangedMail(login));
  }

  private link(path: string, token: string) {
    const url = new URL(path, this.config.get('WEB_URL', { infer: true }));
    url.searchParams.set('token', token);

    return url.toString();
  }

  // Not awaited: the response time must not reveal whether an e-mail was sent, and each link can be requested again
  private dispatch(to: string, mail: Mail) {
    this.transport
      .sendMail({ ...mail, from: this.config.get('MAIL_FROM', { infer: true }), to })
      .catch((error: unknown) => {
        const reason = error instanceof Error ? error.message : 'unknown error';
        this.logger.error(`Sending "${mail.subject}" failed: ${reason}`);
      });
  }
}
