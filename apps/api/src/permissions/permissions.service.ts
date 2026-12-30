import { Inject, Injectable } from '@nestjs/common';

import {
  PERMISSION_KEYS,
  PERMISSIONS,
  ROLE_KEYS,
  ROLE_NAMES,
  type RoleKey,
} from '@mageguildwars/contracts';
import {
  type Database,
  eq,
  inArray,
  notInArray,
  permissions,
  rolePermissions,
  roles,
  sql,
  userRestrictions,
} from '@mageguildwars/db';

import { DRIZZLE } from '../database/database.module';

@Injectable()
export class PermissionsService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  async getRoleKeysById(): Promise<Map<string, RoleKey>> {
    const rows = await this.db.select({ id: roles.id, key: roles.key }).from(roles);

    // The seed is the only writer of this table and takes the keys from ROLE_KEYS
    return new Map(rows.map((row) => [row.id, row.key as RoleKey]));
  }

  async getRoleId(key: RoleKey): Promise<string> {
    const [role] = await this.db.select({ id: roles.id }).from(roles).where(eq(roles.key, key));

    if (!role) {
      throw new Error(`Role "${key}" does not exist: run the seed command`);
    }

    return role.id;
  }

  async getRolePermissions(roleId: string): Promise<Set<string>> {
    const rows = await this.db
      .select({ key: permissions.key })
      .from(rolePermissions)
      .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
      .where(eq(rolePermissions.roleId, roleId));

    return new Set(rows.map((row) => row.key));
  }

  async getRestrictions(userId: string): Promise<Set<string>> {
    const rows = await this.db
      .select({ key: permissions.key })
      .from(userRestrictions)
      .innerJoin(permissions, eq(permissions.id, userRestrictions.permissionId))
      .where(eq(userRestrictions.userId, userId));

    return new Set(rows.map((row) => row.key));
  }

  /** Makes the tables match the matrix from `@mageguildwars/contracts`; safe to run repeatedly */
  async syncMatrix() {
    await this.db.transaction(async (tx) => {
      const savedRoles = await tx
        .insert(roles)
        .values(ROLE_KEYS.map((key) => ({ key, name: ROLE_NAMES[key] })))
        .onConflictDoUpdate({ set: { name: sql`excluded.name` }, target: roles.key })
        .returning();

      const savedPermissions = await tx
        .insert(permissions)
        .values(PERMISSION_KEYS.map((key) => ({ description: PERMISSIONS[key].description, key })))
        .onConflictDoUpdate({
          set: { description: sql`excluded.description` },
          target: permissions.key,
        })
        .returning();

      await tx.delete(permissions).where(notInArray(permissions.key, PERMISSION_KEYS));

      const permissionIds = new Map(savedPermissions.map(({ id, key }) => [key, id]));
      const roleIds = savedRoles.map(({ id }) => id);

      await tx.delete(rolePermissions).where(inArray(rolePermissions.roleId, roleIds));
      await tx
        .insert(rolePermissions)
        .values(
          savedRoles.flatMap((role) =>
            PERMISSION_KEYS.filter((key) => PERMISSIONS[key].roles.some((r) => r === role.key)).map(
              (key) => ({ permissionId: permissionIds.get(key)!, roleId: role.id }),
            ),
          ),
        );
    });
  }
}
