'use client';

import { emailRequestSchema } from '@mageguildwars/contracts';
import { Button, FormAlert, TextField } from 'common/components';
import { useForm } from 'common/hooks';

import { useEditEmail } from '../../api';

type EditEmailFormProps = { accountId: string; pendingEmail: string | null };

export function EditEmailForm({ accountId, pendingEmail }: EditEmailFormProps) {
  const editEmail = useEditEmail(accountId);
  const { formError, getFieldProps, handleSubmit, isSubmitting, reset } = useForm({
    initialValues: { email: '' },
    onSubmit: async (input) => {
      await editEmail.mutateAsync(input);
      reset();
    },
    schema: emailRequestSchema,
  });

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      {formError && <FormAlert>{formError}</FormAlert>}
      {pendingEmail && (
        <FormAlert variant="default">
          Na potwierdzenie czeka{' '}
          <strong className="break-all text-foreground">{pendingEmail}</strong>. Link jest ważny 24
          godziny.
        </FormAlert>
      )}
      <TextField
        {...getFieldProps('email')}
        autoComplete="off"
        hint="Adres zmieni się, gdy właściciel kliknie link wysłany na nowy adres."
        label="Nowy e-mail"
        type="email"
      />
      <Button className="h-10 sm:self-start" disabled={isSubmitting} type="submit">
        Zmień e-mail
      </Button>
    </form>
  );
}
