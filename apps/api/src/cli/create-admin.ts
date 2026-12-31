import { parseArgs } from 'node:util';

import { characterNameSchema, emailSchema } from '@mageguildwars/contracts';

import { CharactersService } from '../characters/characters.service';
import { UsersService } from '../users/users.service';
import { runCommand } from './run-command';

void runCommand('CreateAdmin', async (app) => {
  const { values } = parseArgs({
    options: { email: { type: 'string' }, name: { type: 'string' } },
  });

  if (!values.email || !values.name) {
    throw new Error('Usage: admin:create --email <account e-mail> --name <profile name>');
  }

  const user = await app
    .get(UsersService, { strict: false })
    .findByEmail(emailSchema.parse(values.email));

  if (!user?.emailVerifiedAt) {
    throw new Error('There is no account with this confirmed e-mail address');
  }

  await app
    .get(CharactersService, { strict: false })
    .createFirstAdmin(user.id, characterNameSchema.parse(values.name));

  return `Administrator profile "${values.name}" created and set as active`;
});
