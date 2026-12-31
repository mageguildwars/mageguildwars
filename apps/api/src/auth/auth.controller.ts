import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';

import {
  type ConfirmEmailChangeInput,
  confirmEmailChangeSchema,
  type CurrentUser,
  type EmailRequestInput,
  emailRequestSchema,
  type RegisterInput,
  registerSchema,
  type ResetPasswordInput,
  resetPasswordSchema,
  type SignInInput,
  signInSchema,
  type VerifyEmailInput,
  verifyEmailSchema,
} from '@mageguildwars/contracts';

import { EMAIL_LINK_LIMIT, SIGN_IN_LIMIT } from '../common/throttling';
import { Public } from '../permissions/decorators';
import { AccountService } from './account.service';
import { AuthService } from './auth.service';
import type { RequestWithAuth } from './request-auth';
import { SessionsService } from './sessions.service';

@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly account: AccountService,
    private readonly auth: AuthService,
    private readonly sessions: SessionsService,
  ) {}

  /** Public, because guests and banned accounts need to learn their state too */
  @Get('me')
  me(@Req() request: RequestWithAuth): { user: CurrentUser | null } {
    return { user: request.auth?.user ?? null };
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('register')
  @Throttle(EMAIL_LINK_LIMIT)
  async register(@Body({ schema: registerSchema }) input: RegisterInput) {
    await this.auth.register(input);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('resend-verification')
  @Throttle(EMAIL_LINK_LIMIT)
  async resendVerification(@Body({ schema: emailRequestSchema }) { email }: EmailRequestInput) {
    await this.auth.resendVerification(email);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('verify-email')
  async verifyEmail(@Body({ schema: verifyEmailSchema }) { token }: VerifyEmailInput) {
    await this.auth.verifyEmail(token);
  }

  /** Public, because the link may be opened on a device without a session */
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('confirm-email-change')
  async confirmEmailChange(
    @Body({ schema: confirmEmailChangeSchema }) { token }: ConfirmEmailChangeInput,
  ) {
    await this.account.confirmEmailChange(token);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('login')
  @Throttle(SIGN_IN_LIMIT)
  async login(
    @Body({ schema: signInSchema }) input: SignInInput,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.sessions.start(await this.auth.authenticate(input), response);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('logout')
  async logout(@Req() request: RequestWithAuth, @Res({ passthrough: true }) response: Response) {
    await this.sessions.end(request, response);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('forgot-password')
  @Throttle(EMAIL_LINK_LIMIT)
  async forgotPassword(@Body({ schema: emailRequestSchema }) { email }: EmailRequestInput) {
    await this.auth.requestPasswordReset(email);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('reset-password')
  @Throttle(EMAIL_LINK_LIMIT)
  async resetPassword(@Body({ schema: resetPasswordSchema }) input: ResetPasswordInput) {
    await this.auth.resetPassword(input);
  }
}
