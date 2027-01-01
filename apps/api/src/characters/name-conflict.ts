import { createNameConflictGuard } from '../database/name-conflict';

export const withNameConflict = createNameConflictGuard({
  constraint: 'characters_first_name_lower_unique',
  field: 'firstName',
  message: 'Postać o tym imieniu już istnieje.',
});
