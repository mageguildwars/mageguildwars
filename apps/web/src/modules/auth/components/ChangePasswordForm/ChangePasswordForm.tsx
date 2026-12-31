'use client';

import { changePasswordSchema } from '@mageguildwars/contracts';
import { Button, TextField } from 'common/components';
import { useForm } from 'common/hooks';

import { useChangePassword } from '../../api';
import { FormAlert } from '../FormAlert';
import { NewPasswordField } from '../NewPasswordField';

export function ChangePasswordForm() {
  const changePassword = useChangePassword();
  const { formError, getFieldProps, handleSubmit, isSubmitting, reset } = useForm({
    initialValues: { currentPassword: '', password: '' },
    onSubmit: async (input) => {
      await changePassword.mutateAsync(input);
      reset();
    },
    schema: changePasswordSchema,
  });

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      {formError && <FormAlert>{formError}</FormAlert>}
      {changePassword.isSuccess && (
        <FormAlert variant="default">
          Hasło zmienione. Wylogowaliśmy Cię z pozostałych urządzeń.
        </FormAlert>
      )}
      <TextField
        {...getFieldProps('currentPassword')}
        autoComplete="current-password"
        label="Obecne hasło"
        type="password"
      />
      <NewPasswordField {...getFieldProps('password')} label="Nowe hasło" />
      <Button className="h-10 sm:self-start" disabled={isSubmitting} type="submit">
        Zmień hasło
      </Button>
    </form>
  );
}
