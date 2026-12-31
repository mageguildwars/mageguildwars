'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { createCharacterSchema } from '@mageguildwars/contracts';
import { useCurrentUser } from 'common/api';
import { Alert, AlertDescription, Button, TextField } from 'common/components';
import { useForm } from 'common/hooks';

import { useCreateCharacter } from '../../api';

export function CreateCharacterForm() {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const createCharacter = useCreateCharacter();
  const { formError, getFieldProps, handleSubmit, isSubmitting } = useForm({
    initialValues: { firstName: '' },
    onSubmit: createCharacter.mutateAsync,
    schema: createCharacterSchema,
  });

  // The screen is only for the first character, so it also closes itself once that one exists
  const redirectTo = user === null ? '/login' : user?.activeCharacter ? '/' : undefined;

  useEffect(() => {
    if (redirectTo) {
      router.replace(redirectTo);
    }
  }, [redirectTo, router]);

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      {formError && (
        <Alert variant="destructive">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}
      <TextField
        {...getFieldProps('firstName')}
        autoComplete="off"
        hint="Imię musi być unikalne w grze. Resztę karty uzupełnisz później."
        label="Imię"
      />
      <Button className="h-10" disabled={isSubmitting || !user} type="submit">
        Utwórz postać
      </Button>
    </form>
  );
}
