import { HttpStatus, Injectable } from '@nestjs/common';

import { GOOGLE_SIGN_IN_ERRORS } from '@mageguildwars/contracts';

import { ApiException } from '../common/api.exception';
import { UsersService } from '../users/users.service';
import type { GoogleProfile } from './google-client';

@Injectable()
export class GoogleService {
  constructor(private readonly users: UsersService) {}

  /** Returns the account id; the first sign-in creates the account */
  async findOrCreateAccount({ email, id: googleId }: GoogleProfile): Promise<string> {
    const user = await this.users.findByGoogleId(googleId);

    if (user) {
      if (email && email !== user.email) {
        await this.users.syncGoogleEmail(user.id, email);
      }

      return user.id;
    }

    if (!email) {
      throw new ApiException(
        HttpStatus.FORBIDDEN,
        'EMAIL_NOT_VERIFIED',
        GOOGLE_SIGN_IN_ERRORS.EMAIL_NOT_VERIFIED,
      );
    }

    return this.users.createGoogle({ email, googleId });
  }
}
