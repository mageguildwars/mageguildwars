'use client';

import { type SubmitEvent, useState } from 'react';

import { Button, TextField } from 'common/components';

type AccountSearchFormProps = { initialValue: string; onSearch: (value: string) => void };

export function AccountSearchForm({ initialValue, onSearch }: AccountSearchFormProps) {
  const [value, setValue] = useState(initialValue);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(value.trim());
  };

  return (
    <form className="flex items-end gap-2" onSubmit={handleSubmit} role="search">
      <TextField
        autoComplete="off"
        label="Szukaj konta"
        maxLength={254}
        onChange={({ target }) => setValue(target.value)}
        placeholder="Login, e-mail lub postać"
        type="search"
        value={value}
      />
      <Button className="h-10" type="submit">
        Szukaj
      </Button>
    </form>
  );
}
