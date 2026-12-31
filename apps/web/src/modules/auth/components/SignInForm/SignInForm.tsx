'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { signInSchema } from '@mageguildwars/contracts';
import { getApiErrorBody, useCurrentUser } from 'common/api';
import { Button, TextField } from 'common/components';
import { useForm } from 'common/hooks';

import { useSignIn } from '../../api';
import { FormAlert } from '../FormAlert';
import { TextLink } from '../TextLink';

export function SignInForm() {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const signIn = useSignIn();
  const { formError, getFieldProps, handleSubmit, isSubmitting } = useForm({
    initialValues: { identifier: '', password: '' },
    onSubmit: signIn.mutateAsync,
    schema: signInSchema,
  });

  const needsVerification = getApiErrorBody(signIn.error)?.code === 'EMAIL_NOT_VERIFIED';
  const needsCharacter = user?.permissions.includes('character.create') && !user.activeCharacter;

  // Runs both after signing in and when a signed-in user opens this page
  useEffect(() => {
    if (user) {
      router.replace(needsCharacter ? '/create-character' : '/');
    }
  }, [needsCharacter, router, user]);

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      {formError && (
        <FormAlert>
          {formError}{' '}
          {needsVerification && <TextLink href="/verify-email">Wyślij nowy link</TextLink>}
        </FormAlert>
      )}
      <TextField
        {...getFieldProps('identifier')}
        autoComplete="username"
        label="Login lub e-mail"
      />
      <TextField
        {...getFieldProps('password')}
        autoComplete="current-password"
        label="Hasło"
        labelAction={<TextLink href="/forgot-password">Nie pamiętam hasła</TextLink>}
        type="password"
      />
      <Button className="h-10" disabled={isSubmitting} type="submit">
        Zaloguj się
      </Button>
    </form>
  );
}
