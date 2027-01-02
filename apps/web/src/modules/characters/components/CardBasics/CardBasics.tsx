'use client';

import type { CharacterCardField, CharacterSource } from '@mageguildwars/contracts';
import { useGuilds } from 'common/api';
import { SelectField, TextField } from 'common/components';
import type { FieldProps } from 'common/hooks';

import { OptionalMark } from '../OptionalMark';

type CardBasicsProps = {
  character: CharacterSource;
  getFieldProps: (name: CharacterCardField) => FieldProps;
};

export function CardBasics({ character, getFieldProps }: CardBasicsProps) {
  const { data: guilds = [] } = useGuilds();
  const { editableFields, role } = character;
  const isOwnerView = !editableFields.includes('firstName');

  /** A field that the reader may not change only shows its value; it is not a part of the form */
  const getStaffFieldProps = (name: CharacterCardField) =>
    editableFields.includes(name)
      ? getFieldProps(name)
      : { disabled: true, name, value: character[name] ?? '' };

  // A staff profile has only a name
  if (role !== 'player') {
    return <TextField {...getFieldProps('firstName')} autoComplete="off" label="Nazwa" />;
  }

  return (
    <>
      {isOwnerView && (
        <p className="text-sm text-muted-foreground">
          Imię, nazwisko, gildię i rangę zmienia tylko Moderator lub Administrator. Po zatwierdzeniu
          historii dotyczy to także pozostałych pól.
        </p>
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField {...getStaffFieldProps('firstName')} autoComplete="off" label="Imię" />
        <TextField
          {...getStaffFieldProps('lastName')}
          autoComplete="off"
          label="Nazwisko"
          labelAction={!isOwnerView && <OptionalMark />}
        />
        <TextField
          {...getFieldProps('birthDate')}
          autoComplete="off"
          hint="W dowolnym zapisie, np. 7 lipca X767."
          label="Data urodzenia"
        />
        <TextField
          {...getFieldProps('origin')}
          autoComplete="off"
          hint="Miejsce lub kraina, np. Magnolia."
          label="Pochodzenie"
        />
        <SelectField
          {...getStaffFieldProps('guildId')}
          hint={isOwnerView && editableFields.includes('guildId') && 'Wybierasz ją tylko raz.'}
          label="Gildia"
          options={guilds.map(({ id, name }) => ({ label: name, value: id }))}
          placeholder="Wybierz gildię"
        />
        <TextField
          {...getStaffFieldProps('guildTitle')}
          autoComplete="off"
          hint={!isOwnerView && 'Np. Mag klasy S. To tylko napis.'}
          label="Ranga w gildii"
          labelAction={!isOwnerView && <OptionalMark />}
        />
      </div>
    </>
  );
}
