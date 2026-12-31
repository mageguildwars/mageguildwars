import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';

import {
  type AccountListQuery,
  accountListQuerySchema,
  type ChangeLoginInput,
  changeLoginSchema,
  type ChangeStaffRoleInput,
  changeStaffRoleSchema,
  type CreateStaffProfileInput,
  createStaffProfileSchema,
  type CurrentUser,
  type EmailRequestInput,
  emailRequestSchema,
  type ModerationReasonInput,
  moderationReasonSchema,
  type PermissionKey,
  restrictablePermissionSchema,
} from '@mageguildwars/contracts';

import { SignedInUser } from '../auth/request-auth';
import { EMAIL_LINK_LIMIT } from '../common/throttling';
import { UuidParam } from '../common/uuid-param';
import { RequirePermission } from '../permissions/decorators';
import { ModerationService } from './moderation.service';

@Controller('moderation/accounts')
export class ModerationController {
  constructor(private readonly moderation: ModerationService) {}

  @Get()
  @RequirePermission('profile.edit.basic.other')
  list(
    @SignedInUser() actor: CurrentUser,
    @Query({ schema: accountListQuerySchema }) query: AccountListQuery,
  ) {
    return this.moderation.list(actor, query);
  }

  @Get(':id')
  @RequirePermission('profile.edit.basic.other')
  get(@SignedInUser() actor: CurrentUser, @UuidParam('id') id: string) {
    return this.moderation.getDetails(actor, id);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Put(':id/login')
  @RequirePermission('profile.edit.basic.other')
  async changeLogin(
    @SignedInUser() actor: CurrentUser,
    @UuidParam('id') id: string,
    @Body({ schema: changeLoginSchema }) { login }: ChangeLoginInput,
  ) {
    await this.moderation.changeLogin(actor, id, login);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Put(':id/email')
  @RequirePermission('profile.edit.email.other')
  @Throttle(EMAIL_LINK_LIMIT)
  async changeEmail(
    @SignedInUser() actor: CurrentUser,
    @UuidParam('id') id: string,
    @Body({ schema: emailRequestSchema }) { email }: EmailRequestInput,
  ) {
    await this.moderation.changeEmail(actor, id, email);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Post(':id/password-reset')
  @RequirePermission('profile.password.reset.other')
  @Throttle(EMAIL_LINK_LIMIT)
  async sendPasswordReset(@SignedInUser() actor: CurrentUser, @UuidParam('id') id: string) {
    await this.moderation.sendPasswordReset(actor, id);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Put(':id/ban')
  @RequirePermission('user.ban')
  async ban(
    @SignedInUser() actor: CurrentUser,
    @UuidParam('id') id: string,
    @Body({ schema: moderationReasonSchema }) { reason }: ModerationReasonInput,
  ) {
    await this.moderation.ban(actor, id, reason);
  }

  @Delete(':id/ban')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission('user.ban')
  async liftBan(@SignedInUser() actor: CurrentUser, @UuidParam('id') id: string) {
    await this.moderation.liftBan(actor, id);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Put(':id/restrictions/:permission')
  @RequirePermission('user.restrict')
  async restrict(
    @SignedInUser() actor: CurrentUser,
    @UuidParam('id') id: string,
    @Param('permission', { schema: restrictablePermissionSchema }) permission: PermissionKey,
    @Body({ schema: moderationReasonSchema }) { reason }: ModerationReasonInput,
  ) {
    await this.moderation.restrict(actor, id, permission, reason);
  }

  @Delete(':id/restrictions/:permission')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission('user.restrict')
  async liftRestriction(
    @SignedInUser() actor: CurrentUser,
    @UuidParam('id') id: string,
    @Param('permission', { schema: restrictablePermissionSchema }) permission: PermissionKey,
  ) {
    await this.moderation.liftRestriction(actor, id, permission);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission('user.delete')
  async deleteAccount(@SignedInUser() actor: CurrentUser, @UuidParam('id') id: string) {
    await this.moderation.deleteAccount(actor, id);
  }

  @Post(':id/staff-profiles')
  @RequirePermission('character.role.assign')
  createStaffProfile(
    @UuidParam('id') id: string,
    @Body({ schema: createStaffProfileSchema }) input: CreateStaffProfileInput,
  ) {
    return this.moderation.createStaffProfile(id, input);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Put(':id/staff-profiles/:characterId/role')
  @RequirePermission('character.role.assign')
  async changeStaffRole(
    @SignedInUser() actor: CurrentUser,
    @UuidParam('id') id: string,
    @UuidParam('characterId') characterId: string,
    @Body({ schema: changeStaffRoleSchema }) { role }: ChangeStaffRoleInput,
  ) {
    await this.moderation.changeStaffRole(actor, id, characterId, role);
  }
}
