'use client';

import { useGuilds } from 'common/api';
import { SelectField, TextField } from 'common/components';
import type { FieldProps } from 'common/hooks';

import { OptionalMark } from '../OptionalMark';

type CardBasicsProps = {
  getFieldProps: (name: string) => FieldProps;
  /** A staff profile has only a name */
  isPlayer: boolean;
};

export function CardBasics({ getFieldProps, isPlayer }: CardBasicsProps) {
  const { data: guilds = [] } = useGuilds();

  if (!isPlayer) {
    return <TextField {...getFieldProps('firstName')} autoComplete="off" label="Nazwa" />;
  }

  return (
    <>
      <p className="text-sm text-muted-foreground">
        Po zatwierdzeniu historii te dane zmienia tylko Moderator lub Administrator.
      </p>
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField {...getFieldProps('firstName')} autoComplete="off" label="Imię" />
        <TextField
          {...getFieldProps('lastName')}
          autoComplete="off"
          label="Nazwisko"
          labelAction={<OptionalMark />}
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
        <SelectField {...getFieldProps('guildId')} label="Gildia">
          <option value="">Wybierz gildię</option>
          {guilds.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
        <TextField
          {...getFieldProps('guildTitle')}
          autoComplete="off"
          hint="Np. Mag klasy S. To tylko napis."
          label="Ranga w gildii"
          labelAction={<OptionalMark />}
        />
      </div>
    </>
  );
}
