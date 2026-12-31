import { Injectable } from '@nestjs/common';

import { type CurrentUser, PERMISSION_KEYS } from '@mageguildwars/contracts';

import { CharactersService } from '../characters/characters.service';
import { PermissionsService } from '../permissions/permissions.service';
import { resolvePermission } from '../permissions/resolve-permission';
import { UsersService } from '../users/users.service';

@Injectable()
export class CurrentUserService {
  constructor(
    private readonly characters: CharactersService,
    private readonly permissions: PermissionsService,
    private readonly users: UsersService,
  ) {}

  async load(userId: string): Promise<CurrentUser | undefined> {
    const user = await this.users.findById(userId);

    if (!user) {
      return undefined;
    }

    const [active, restrictions] = await Promise.all([
      user.activeCharacterId
        ? this.characters.findActive(user.id, user.activeCharacterId)
        : undefined,
      this.permissions.getRestrictions(user.id),
    ]);

    const subject = {
      isBanned: user.bannedAt !== null,
      restrictions: new Set(restrictions.map(({ permission }) => permission)),
      rolePermissions: active ? await this.permissions.getRolePermissions(active.roleId) : null,
    };

    return {
      activeCharacter: active?.summary ?? null,
      authProvider: user.authProvider,
      ban: user.bannedAt
        ? { bannedAt: user.bannedAt.toISOString(), reason: user.banReason ?? '' }
        : null,
      email: user.email,
      guildId: active?.guildId ?? null,
      id: user.id,
      login: user.login,
      pendingEmail: user.pendingEmail,
      permissions: PERMISSION_KEYS.filter((key) => resolvePermission(subject, key)),
      restrictions,
    };
  }
}
