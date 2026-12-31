'use client';

import { getErrorMessage } from 'common/api';
import { Button, FormAlert } from 'common/components';

import { useSendPasswordReset } from '../../api';

type PasswordResetButtonProps = { accountId: string };

export function PasswordResetButton({ accountId }: PasswordResetButtonProps) {
  const sendPasswordReset = useSendPasswordReset(accountId);

  return (
    <div className="flex flex-col gap-4">
      {sendPasswordReset.error && <FormAlert>{getErrorMessage(sendPasswordReset.error)}</FormAlert>}
      {sendPasswordReset.isSuccess && (
        <FormAlert variant="default">Link do zmiany hasła wysłany na adres konta.</FormAlert>
      )}
      <Button
        className="h-10 sm:self-start"
        disabled={sendPasswordReset.isPending}
        onClick={() => sendPasswordReset.mutate()}
        variant="outline"
      >
        Wyślij link do zmiany hasła
      </Button>
    </div>
  );
}
