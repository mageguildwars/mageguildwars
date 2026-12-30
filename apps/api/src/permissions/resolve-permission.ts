import { type PermissionKey, PERMISSIONS_WITHOUT_CHARACTER } from '@mageguildwars/contracts';

export type PermissionSubject = {
  isBanned: boolean;
  restrictions: ReadonlySet<string>;
  /** Permissions of the acting character's role; `null` when the account has no active character */
  rolePermissions: ReadonlySet<string> | null;
};

/** Order of checks: docs/permissions/model.md, "Rozstrzyganie" */
export const resolvePermission = (
  { isBanned, restrictions, rolePermissions }: PermissionSubject,
  permission: PermissionKey,
): boolean => {
  if (isBanned || restrictions.has(permission)) {
    return false;
  }

  return rolePermissions === null
    ? PERMISSIONS_WITHOUT_CHARACTER.includes(permission)
    : rolePermissions.has(permission);
};
