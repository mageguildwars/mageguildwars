'use client';

import { useState } from 'react';

import { registerSchema } from '@mageguildwars/contracts';
import { Button, FormAlert, TextField } from 'common/components';
import { useForm } from 'common/hooks';

import { useRegister } from '../../api';
import { AuthHeading } from '../AuthHeading';
import { CheckInbox } from '../CheckInbox';
import { GoogleSignIn } from '../GoogleSignIn';
import { NewPasswordField } from '../NewPasswordField';
import { TextLink } from '../TextLink';

export function RegisterForm() {
  const register = useRegister();
  const [registeredEmail, setRegisteredEmail] = useState<string>();
  const { formError, getFieldProps, handleSubmit, isSubmitting } = useForm({
    initialValues: { email: '', login: '', password: '' },
    onSubmit: async (input) => {
      await register.mutateAsync(input);
      setRegisteredEmail(input.email);
    },
    schema: registerSchema,
  });

  if (registeredEmail) {
    return <CheckInbox email={registeredEmail} />;
  }

  return (
    <>
      <AuthHeading title="Załóż konto" />
      <GoogleSignIn />
      <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
        {formError && <FormAlert>{formError}</FormAlert>}
        <TextField
          {...getFieldProps('login')}
          autoComplete="username"
          hint="Login widzisz tylko Ty, Moderatorzy i Administratorzy."
          label="Login"
        />
        <TextField {...getFieldProps('email')} autoComplete="email" label="E-mail" type="email" />
        <NewPasswordField {...getFieldProps('password')} label="Hasło" />
        <Button className="h-10" disabled={isSubmitting} type="submit">
          Załóż konto
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        Masz już konto? <TextLink href="/login">Zaloguj się</TextLink>
      </p>
    </>
  );
}
