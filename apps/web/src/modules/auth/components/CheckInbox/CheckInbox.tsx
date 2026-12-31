'use client';

import { getErrorMessage } from 'common/api';
import { Button } from 'common/components';

import { useResendVerification } from '../../api';
import { AuthHeading } from '../AuthHeading';
import { FormAlert } from '../FormAlert';

type CheckInboxProps = { email: string };

export function CheckInbox({ email }: CheckInboxProps) {
  const resend = useResendVerification();

  return (
    <>
      <AuthHeading title="Sprawdź pocztę">
        Wysłaliśmy link aktywacyjny na <strong className="text-foreground">{email}</strong>. Link
        jest ważny 24 godziny.
      </AuthHeading>
      {resend.isSuccess && (
        <FormAlert variant="default">Wysłaliśmy nowy link. Poprzedni przestał działać.</FormAlert>
      )}
      {resend.isError && <FormAlert>{getErrorMessage(resend.error)}</FormAlert>}
      <Button
        className="h-10"
        disabled={resend.isPending}
        onClick={() => resend.mutate({ email })}
        variant="outline"
      >
        Wyślij link ponownie
      </Button>
    </>
  );
}
