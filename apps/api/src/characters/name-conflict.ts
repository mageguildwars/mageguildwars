import { HttpStatus } from '@nestjs/common';

import { ApiException } from '../common/api.exception';
import { getUniqueViolation } from '../database/unique-violation';

export const withNameConflict = async <T>(save: () => Promise<T>): Promise<T> => {
  try {
    return await save();
  } catch (error) {
    if (getUniqueViolation(error) !== 'characters_first_name_lower_unique') {
      throw error;
    }

    const message = 'Postać o tym imieniu już istnieje.';
    throw new ApiException(HttpStatus.CONFLICT, 'NAME_TAKEN', message, { firstName: message });
  }
};
