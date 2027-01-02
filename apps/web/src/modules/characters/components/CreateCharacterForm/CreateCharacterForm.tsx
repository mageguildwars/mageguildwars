'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { createCharacterSchema } from '@mageguildwars/contracts';
import { useCurrentUser, useGuilds } from 'common/api';
import { Button, FormAlert, SelectField, TextField } from 'common/components';
import { useForm } from 'common/hooks';

import { useCreateCharacter } from '../../api';
import { OptionalMark } from '../OptionalMark';

export function CreateCharacterForm() {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const { data: guilds } = useGuilds();
  const createCharacter = useCreateCharacter();
  const { formError, getFieldProps, handleSubmit, isSubmitting } = useForm({
    initialValues: { firstName: '', guildId: '', lastName: '' },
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
      {formError && <FormAlert>{formError}</FormAlert>}
      {guilds?.length === 0 && (
        <FormAlert variant="default">
          W grze nie ma jeszcze żadnej gildii. Postać założysz, gdy Administrator doda pierwszą.
        </FormAlert>
      )}
      <TextField
        {...getFieldProps('firstName')}
        autoComplete="off"
        hint="Imię musi być unikalne w grze."
        label="Imię"
      />
      <TextField
        {...getFieldProps('lastName')}
        autoComplete="off"
        label="Nazwisko"
        labelAction={<OptionalMark />}
      />
      <SelectField
        {...getFieldProps('guildId')}
        label="Gildia"
        options={(guilds ?? []).map(({ id, name }) => ({ label: name, value: id }))}
        placeholder="Wybierz gildię"
      />
      <p className="text-sm text-muted-foreground">
        Później imię, nazwisko i gildię zmieni tylko Moderator lub Administrator. Resztę karty
        uzupełnisz po utworzeniu postaci.
      </p>
      <Button className="h-10" disabled={isSubmitting || !user} type="submit">
        Utwórz postać
      </Button>
    </form>
  );
}
