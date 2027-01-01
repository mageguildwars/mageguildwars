import { HttpStatus } from '@nestjs/common';

import { ApiException } from '../common/api.exception';
import { getUniqueViolation } from './unique-violation';

type NameConflict = {
  /** Unique index on the name */
  constraint: string;
  /** Form field that shows the message */
  field: string;
  message: string;
};

export const createNameConflictGuard =
  ({ constraint, field, message }: NameConflict) =>
  async <T>(save: () => Promise<T>): Promise<T> => {
    try {
      return await save();
    } catch (error) {
      if (getUniqueViolation(error) !== constraint) {
        throw error;
      }

      throw new ApiException(HttpStatus.CONFLICT, 'NAME_TAKEN', message, { [field]: message });
    }
  };
