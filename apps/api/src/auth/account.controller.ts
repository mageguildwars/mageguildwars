import { Body, Controller, HttpCode, HttpStatus, Put, Req } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';

import {
  type ChangeEmailInput,
  changeEmailSchema,
  type ChangeLoginInput,
  changeLoginSchema,
  type ChangePasswordInput,
  changePasswordSchema,
} from '@mageguildwars/contracts';

import { CURRENT_PASSWORD_LIMIT } from '../common/throttling';
import { RequirePermission } from '../permissions/decorators';
import { AccountService } from './account.service';
import { UserId } from './request-auth';

@Controller('users/me')
export class AccountController {
  constructor(private readonly account: AccountService) {}

  @HttpCode(HttpStatus.NO_CONTENT)
  @Put('password')
  @RequirePermission('profile.password.change.own')
  @Throttle(CURRENT_PASSWORD_LIMIT)
  async changePassword(
    @UserId() userId: string,
    @Body({ schema: changePasswordSchema }) input: ChangePasswordInput,
    @Req() request: Request,
  ) {
    await this.account.changePassword(userId, input, request);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Put('login')
  @RequirePermission('profile.edit.basic.own')
  async changeLogin(
    @UserId() userId: string,
    @Body({ schema: changeLoginSchema }) { login }: ChangeLoginInput,
  ) {
    await this.account.changeLogin(userId, login);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Put('email')
  @RequirePermission('profile.edit.basic.own')
  @Throttle(CURRENT_PASSWORD_LIMIT)
  async changeEmail(
    @UserId() userId: string,
    @Body({ schema: changeEmailSchema }) input: ChangeEmailInput,
  ) {
    await this.account.requestEmailChange(userId, input);
  }
}
