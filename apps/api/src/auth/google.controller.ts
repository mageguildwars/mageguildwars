import { Controller, Get, Req, Res, UseFilters } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';

import { SIGN_IN_LIMIT } from '../common/throttling';
import type { Env } from '../config/env.schema';
import { Public } from '../permissions/decorators';
import { GoogleClient } from './google-client';
import { GoogleErrorFilter } from './google-error.filter';
import { GoogleService } from './google.service';
import { getCookieName, getCookieOptions, readCookie } from './session-cookie';
import { SessionsService } from './sessions.service';

const FLOW_TTL_MS = 10 * 60 * 1000;

@Public()
@Controller('auth/google')
@UseFilters(GoogleErrorFilter)
export class GoogleController {
  private readonly cookieName: string;
  private readonly isProduction: boolean;

  constructor(
    private readonly client: GoogleClient,
    private readonly config: ConfigService<Env, true>,
    private readonly google: GoogleService,
    private readonly sessions: SessionsService,
  ) {
    this.isProduction = config.get('NODE_ENV', { infer: true }) === 'production';
    this.cookieName = getCookieName('mgw_google', this.isProduction);
  }

  @Get()
  async start(@Res() response: Response) {
    const { flow, url } = await this.client.start();

    response.cookie(this.cookieName, flow, {
      ...getCookieOptions(this.isProduction),
      maxAge: FLOW_TTL_MS,
    });
    response.redirect(url);
  }

  @Get('callback')
  @Throttle(SIGN_IN_LIMIT)
  async finish(@Req() request: Request, @Res() response: Response) {
    const webUrl = this.config.get('WEB_URL', { infer: true });
    const flow = readCookie(request.headers.cookie, this.cookieName);
    response.clearCookie(this.cookieName, getCookieOptions(this.isProduction));

    const profile = await this.client.finish(new URL(request.originalUrl, webUrl).search, flow);

    if (profile) {
      await this.sessions.start(await this.google.findOrCreateAccount(profile), response);
    }

    // The sign-in page sends a signed-in user further
    response.redirect(`${webUrl}/login`);
  }
}
