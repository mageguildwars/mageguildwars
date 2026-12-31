import { GOOGLE_SIGN_IN_ERRORS, isGoogleSignInErrorCode } from '@mageguildwars/contracts';
import { FormAlert } from 'common/components';

import type { LinkSearchParams } from '../../models';

type SignInErrorProps = { searchParams: LinkSearchParams };

/** Explains why the return from Google did not sign the user in */
export async function SignInError({ searchParams }: SignInErrorProps) {
  const { error } = await searchParams;

  return isGoogleSignInErrorCode(error) && <FormAlert>{GOOGLE_SIGN_IN_ERRORS[error]}</FormAlert>;
}
