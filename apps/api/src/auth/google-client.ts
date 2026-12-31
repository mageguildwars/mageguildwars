import { HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  authorizationCodeGrant,
  AuthorizationResponseError,
  buildAuthorizationUrl,
  calculatePKCECodeChallenge,
  type Configuration,
  discovery,
  randomNonce,
  randomPKCECodeVerifier,
  randomState,
} from 'openid-client';

import { emailSchema } from '@mageguildwars/contracts';

import { ApiException } from '../common/api.exception';
import type { Env } from '../config/env.schema';

const ISSUER = new URL('https://accounts.google.com');
const TIMEOUT_SECONDS = 10;

export type GoogleProfile = {
  /** `null` when Google does not confirm that the address belongs to this person */
  email: string | null;
  id: string;
};

@Injectable()
export class GoogleClient {
  private configuration?: Promise<Configuration>;

  constructor(private readonly config: ConfigService<Env, true>) {}

  /** `flow` has to come back unchanged from the same browser when Google redirects to us */
  async start(): Promise<{ flow: string; url: string }> {
    const configuration = await this.getConfiguration();
    const [state, nonce, codeVerifier] = [randomState(), randomNonce(), randomPKCECodeVerifier()];

    const url = buildAuthorizationUrl(configuration, {
      code_challenge: await calculatePKCECodeChallenge(codeVerifier),
      code_challenge_method: 'S256',
      nonce,
      prompt: 'select_account',
      redirect_uri: this.config.get('GOOGLE_REDIRECT_URI', { infer: true }),
      scope: 'openid email',
      state,
    });

    return { flow: [state, nonce, codeVerifier].join('.'), url: url.href };
  }

  /** Returns `null` when the user gave up on the Google page */
  async finish(search: string, flow: string | undefined): Promise<GoogleProfile | null> {
    const [expectedState, expectedNonce, pkceCodeVerifier] = flow?.split('.') ?? [];

    if (!expectedState || !expectedNonce || !pkceCodeVerifier) {
      throw new ApiException(
        HttpStatus.BAD_REQUEST,
        'REQUEST_FAILED',
        'Logowanie przez Google wygasło.',
      );
    }

    const currentUrl = new URL(this.config.get('GOOGLE_REDIRECT_URI', { infer: true }));
    currentUrl.search = search;

    try {
      const tokens = await authorizationCodeGrant(await this.getConfiguration(), currentUrl, {
        expectedNonce,
        expectedState,
        idTokenExpected: true,
        pkceCodeVerifier,
      });
      const claims = tokens.claims()!;

      return {
        email: claims.email_verified === true ? emailSchema.parse(claims.email) : null,
        id: claims.sub,
      };
    } catch (error) {
      if (error instanceof AuthorizationResponseError && error.error === 'access_denied') {
        return null;
      }

      throw error;
    }
  }

  /** Loaded on first use, so that a Google outage cannot stop the API from starting */
  private getConfiguration() {
    this.configuration ??= discovery(
      ISSUER,
      this.config.get('GOOGLE_CLIENT_ID', { infer: true }),
      this.config.get('GOOGLE_CLIENT_SECRET', { infer: true }),
      undefined,
      { timeout: TIMEOUT_SECONDS },
    ).catch((error: unknown) => {
      this.configuration = undefined;
      throw error;
    });

    return this.configuration;
  }
}
