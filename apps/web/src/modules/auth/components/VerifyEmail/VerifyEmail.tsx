'use client';

import Link from 'next/link';
import { use } from 'react';

import { getErrorMessage } from 'common/api';
import { Button, buttonVariants } from 'common/components';

import { useResendVerification, useVerifyEmail } from '../../api';
import type { LinkSearchParams } from '../../models';
import { AuthHeading } from '../AuthHeading';
import { EmailRequestForm } from '../EmailRequestForm';
import { FormAlert } from '../FormAlert';

type VerifyEmailProps = { searchParams: LinkSearchParams };

export function VerifyEmail({ searchParams }: VerifyEmailProps) {
  const { token } = use(searchParams);
  const resend = useResendVerification();
  const verify = useVerifyEmail();

  if (verify.isSuccess) {
    return (
      <>
        <AuthHeading title="Adres potwierdzony">
          Konto jest aktywne. Możesz się zalogować.
        </AuthHeading>
        <Link href="/login" className={buttonVariants({ className: 'h-10' })}>
          Zaloguj się
        </Link>
      </>
    );
  }

  // Confirmed with a click, not on load: mail scanners open links and would use them up
  if (typeof token === 'string' && !verify.isError) {
    return (
      <>
        <AuthHeading title="Potwierdź adres">Został ostatni krok zakładania konta.</AuthHeading>
        <Button
          className="h-10"
          disabled={verify.isPending}
          onClick={() => verify.mutate({ token })}
        >
          Potwierdź adres
        </Button>
      </>
    );
  }

  return (
    <>
      <AuthHeading title="Wyślij nowy link">
        Podaj e-mail użyty przy zakładaniu konta. Link będzie ważny 24 godziny.
      </AuthHeading>
      {verify.isError && <FormAlert>{getErrorMessage(verify.error)}</FormAlert>}
      <EmailRequestForm
        onSubmit={resend.mutateAsync}
        successMessage="Jeśli konto z tym adresem czeka na potwierdzenie, link już do Ciebie idzie."
      />
    </>
  );
}
