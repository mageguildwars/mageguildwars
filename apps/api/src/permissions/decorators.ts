import { SetMetadata } from '@nestjs/common';

import type { PermissionKey } from '@mageguildwars/contracts';

export const PUBLIC_METADATA = 'isPublic';
export const PERMISSION_METADATA = 'requiredPermission';

/** Every endpoint requires a session unless it is marked with this decorator */
export const Public = () => SetMetadata(PUBLIC_METADATA, true);

export const RequirePermission = (permission: PermissionKey) =>
  SetMetadata(PERMISSION_METADATA, permission);
