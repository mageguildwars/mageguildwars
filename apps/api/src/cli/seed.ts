import { PermissionsService } from '../permissions/permissions.service';
import { runCommand } from './run-command';

void runCommand('Seed', async (app) => {
  await app.get(PermissionsService, { strict: false }).syncMatrix();

  return 'Roles and permissions are up to date';
});
