'use client';

import { changeLoginSchema } from '@mageguildwars/contracts';
import { Button, TextField } from 'common/components';
import { useForm } from 'common/hooks';

import { useChangeLogin } from '../../api';
import { FormAlert } from '../FormAlert';

type ChangeLoginFormProps = { login: string };

export function ChangeLoginForm({ login }: ChangeLoginFormProps) {
  const changeLogin = useChangeLogin();
  const { formError, getFieldProps, handleSubmit, isSubmitting } = useForm({
    initialValues: { login },
    onSubmit: changeLogin.mutateAsync,
    schema: changeLoginSchema,
  });

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      {formError && <FormAlert>{formError}</FormAlert>}
      {changeLogin.isSuccess && <FormAlert variant="default">Login zmieniony.</FormAlert>}
      <TextField
        {...getFieldProps('login')}
        autoComplete="username"
        hint="Login widzisz tylko Ty, Moderatorzy i Administratorzy."
        label="Login"
      />
      <Button className="h-10 sm:self-start" disabled={isSubmitting} type="submit">
        Zmień login
      </Button>
    </form>
  );
}
