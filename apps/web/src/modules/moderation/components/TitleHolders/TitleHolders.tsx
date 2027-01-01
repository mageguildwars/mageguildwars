'use client';

import Link from 'next/link';
import { useState } from 'react';

import type { TitleHolder } from '@mageguildwars/contracts';
import { getErrorMessage, useCharacterSearch } from 'common/api';
import { Button, FormAlert, PanelSection, TextField } from 'common/components';
import { getFullName } from 'common/utils';

import { useGiveTitle, useTakeTitle } from '../../api';

type TitleHoldersProps = { holders: TitleHolder[]; titleId: string };

export function TitleHolders({ holders, titleId }: TitleHoldersProps) {
  const giveTitle = useGiveTitle(titleId);
  const takeTitle = useTakeTitle(titleId);
  const [text, setText] = useState('');
  const search = text.trim();
  const { data } = useCharacterSearch(search);

  const error = giveTitle.error ?? takeTitle.error;
  const isPending = giveTitle.isPending || takeTitle.isPending;
  // Staff profiles have no card on which a title could show
  const candidates = search
    ? data?.filter(
        ({ id, role }) => role === 'player' && !holders.some((holder) => holder.id === id),
      )
    : undefined;

  const give = (characterId: string) => {
    takeTitle.reset();
    giveTitle.mutate(characterId, { onSuccess: () => setText('') });
  };

  const take = (characterId: string) => {
    giveTitle.reset();
    takeTitle.mutate(characterId);
  };

  return (
    <PanelSection title="Postacie z tym tytułem">
      {error && <FormAlert>{getErrorMessage(error)}</FormAlert>}
      {holders.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nikt nie ma jeszcze tego tytułu.</p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {holders.map((holder) => (
            <li key={holder.id} className="flex items-center justify-between gap-4 px-4 py-2">
              <Link
                href={`/characters/${holder.id}`}
                className="min-w-0 font-medium wrap-anywhere underline-offset-4 hover:underline"
              >
                {getFullName(holder)}
              </Link>
              <Button
                aria-label={`Odbierz tytuł: ${getFullName(holder)}`}
                disabled={isPending}
                onClick={() => take(holder.id)}
                variant="outline"
              >
                Odbierz
              </Button>
            </li>
          ))}
        </ul>
      )}
      <TextField
        autoComplete="off"
        hint="Tytuł może dostać zatwierdzona postać gracza."
        label="Nadaj postaci"
        maxLength={100}
        onChange={({ target }) => setText(target.value)}
        placeholder="Imię postaci"
        type="search"
        value={text}
      />
      {candidates?.length === 0 && (
        <p className="text-sm text-muted-foreground" role="status">
          Nie ma takiej postaci bez tego tytułu.
        </p>
      )}
      {candidates && candidates.length > 0 && (
        <ul aria-label="Pasujące postacie" className="divide-y rounded-lg border">
          {candidates.map((candidate) => (
            <li key={candidate.id} className="flex items-center justify-between gap-4 px-4 py-2">
              <span className="min-w-0 wrap-anywhere">{getFullName(candidate)}</span>
              <Button
                aria-label={`Nadaj tytuł: ${getFullName(candidate)}`}
                disabled={isPending}
                onClick={() => give(candidate.id)}
              >
                Nadaj
              </Button>
            </li>
          ))}
        </ul>
      )}
    </PanelSection>
  );
}
