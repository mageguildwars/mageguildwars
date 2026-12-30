import { PERMISSION_KEYS, PERMISSIONS, ROLE_KEYS, type RoleKey } from '@mageguildwars/contracts';

import { type PermissionSubject, resolvePermission } from './resolve-permission';

const permissionsOf = (role: RoleKey) =>
  new Set<string>(PERMISSION_KEYS.filter((key) => PERMISSIONS[key].roles.some((r) => r === role)));

const subject = (overrides: Partial<PermissionSubject> = {}): PermissionSubject => ({
  isBanned: false,
  restrictions: new Set(),
  rolePermissions: permissionsOf('player'),
  ...overrides,
});

const granted = (input: PermissionSubject) =>
  PERMISSION_KEYS.filter((key) => resolvePermission(input, key));

describe('resolvePermission', () => {
  it.each(ROLE_KEYS)('grants exactly the permissions of the role %s', (role) => {
    const rolePermissions = permissionsOf(role);

    expect(new Set(granted(subject({ rolePermissions })))).toEqual(rolePermissions);
  });

  it('denies everything to a banned account, also to an Administrator', () => {
    expect(granted(subject({ isBanned: true, rolePermissions: permissionsOf('admin') }))).toEqual(
      [],
    );
  });

  it('lets a restriction override the role', () => {
    const restricted = subject({ restrictions: new Set(['post.create']) });

    expect(resolvePermission(restricted, 'post.create')).toBe(false);
    expect(resolvePermission(restricted, 'post.edit.own')).toBe(true);
  });

  it('allows an account without a character only to create one and manage its own profile', () => {
    expect(granted(subject({ rolePermissions: null })).sort()).toEqual([
      'character.create',
      'profile.edit.basic.own',
      'profile.edit.notifications.own',
      'profile.password.change.own',
    ]);
  });

  it('applies restrictions to an account without a character', () => {
    const restricted = subject({
      restrictions: new Set(['character.create']),
      rolePermissions: null,
    });

    expect(resolvePermission(restricted, 'character.create')).toBe(false);
  });
});
