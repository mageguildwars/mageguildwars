'use client';

import { changeEmailSchema } from '@mageguildwars/contracts';
import { Button, TextField } from 'common/components';
import { useForm } from 'common/hooks';

import { useChangeEmail } from '../../api';
import { FormAlert } from '../FormAlert';

type ChangeEmailFormProps = { pendingEmail: string | null };

export function ChangeEmailForm({ pendingEmail }: ChangeEmailFormProps) {
  const changeEmail = useChangeEmail();
  const { formError, getFieldProps, handleSubmit, isSubmitting, reset } = useForm({
    initialValues: { currentPassword: '', email: '' },
    onSubmit: async (input) => {
      await changeEmail.mutateAsync(input);
      reset();
    },
    schema: changeEmailSchema,
  });

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      {formError && <FormAlert>{formError}</FormAlert>}
      {pendingEmail && (
        <FormAlert variant="default">
          Wysłaliśmy link na <strong className="break-all text-foreground">{pendingEmail}</strong>.
          Adres zmieni się po kliknięciu linku, ważnego 24 godziny. Aby dostać nowy link, wyślij
          formularz jeszcze raz.
        </FormAlert>
      )}
      <TextField
        {...getFieldProps('email')}
        autoComplete="email"
        hint="Zmianę potwierdzisz linkiem wysłanym na nowy adres."
        label="Nowy e-mail"
        type="email"
      />
      <TextField
        {...getFieldProps('currentPassword')}
        autoComplete="current-password"
        label="Obecne hasło"
        type="password"
      />
      <Button className="h-10 sm:self-start" disabled={isSubmitting} type="submit">
        Zmień e-mail
      </Button>
    </form>
  );
}
