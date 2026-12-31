import { Controller, Get, HttpStatus } from '@nestjs/common';

import type { AccountProfile } from '@mageguildwars/contracts';

import { ApiException } from '../common/api.exception';
import { UuidParam } from '../common/uuid-param';
import { RequirePermission } from '../permissions/decorators';
import { UsersService } from '../users/users.service';
import { CharactersService } from './characters.service';

@Controller('users')
export class ProfilesController {
  constructor(
    private readonly characters: CharactersService,
    private readonly users: UsersService,
  ) {}

  @Get(':id')
  @RequirePermission('profile.view')
  async get(@UuidParam('id') id: string): Promise<AccountProfile> {
    if (!(await this.users.findById(id))) {
      throw new ApiException(HttpStatus.NOT_FOUND, 'NOT_FOUND', 'Nie znaleziono tego profilu.');
    }

    return { characters: await this.characters.listApproved(id), id };
  }
}
