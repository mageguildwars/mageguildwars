import { Suspense } from 'react';

import { AuthHeading, GoogleSignIn, SignInError, SignInForm, TextLink } from '../../components';
import type { LinkSearchParams } from '../../models';

type LoginPageProps = { searchParams: LinkSearchParams };

export function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <>
      <AuthHeading title="Zaloguj się" />
      <Suspense>
        <SignInError searchParams={searchParams} />
      </Suspense>
      <GoogleSignIn />
      <SignInForm />
      <p className="text-center text-sm text-muted-foreground">
        Nie masz konta? <TextLink href="/register">Załóż konto</TextLink>
      </p>
    </>
  );
}
