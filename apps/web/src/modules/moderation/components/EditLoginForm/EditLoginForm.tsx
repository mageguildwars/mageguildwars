'use client';

import { changeLoginSchema } from '@mageguildwars/contracts';
import { Button, FormAlert, TextField } from 'common/components';
import { useForm } from 'common/hooks';

import { useEditLogin } from '../../api';

type EditLoginFormProps = { accountId: string; login: string };

export function EditLoginForm({ accountId, login }: EditLoginFormProps) {
  const editLogin = useEditLogin(accountId);
  const { formError, getFieldProps, handleSubmit, isSubmitting } = useForm({
    initialValues: { login },
    onSubmit: editLogin.mutateAsync,
    schema: changeLoginSchema,
  });

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      {formError && <FormAlert>{formError}</FormAlert>}
      {editLogin.isSuccess && <FormAlert variant="default">Login zmieniony.</FormAlert>}
      <TextField
        {...getFieldProps('login')}
        autoComplete="off"
        hint="O zmianie powiadomimy właściciela e-mailem."
        label="Login"
      />
      <Button className="h-10 sm:self-start" disabled={isSubmitting} type="submit">
        Zmień login
      </Button>
    </form>
  );
}
