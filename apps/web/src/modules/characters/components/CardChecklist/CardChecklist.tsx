import { CheckIcon, XIcon } from 'lucide-react';

import { REQUIRED_CARD_FIELDS } from '@mageguildwars/contracts';
import { cn } from 'common/utils';

import { REQUIRED_FIELD_LABELS, type RequiredField } from '../CardCompleteness/labels';

type CardChecklistProps = { missing: RequiredField[] };

export function CardChecklist({ missing }: CardChecklistProps) {
  return (
    <>
      <p className="text-sm text-muted-foreground">
        Najpierw Moderator lub Administrator zatwierdza historię i przyznaje PD na start. Potem
        wysyłasz kartę jeszcze raz, do końcowego zatwierdzenia. Do czasu decyzji nie można jej
        zmieniać, ale możesz ją wycofać.
      </p>
      <p className="text-sm text-muted-foreground">
        Gdy historia zostanie zatwierdzona, imię, nazwisko, datę urodzenia, pochodzenie, gildię i
        rangę zmieni już tylko Moderator lub Administrator. Avatar, sygnaturę i opisy możesz
        zmieniać dalej.
      </p>
      <ul aria-label="Wymagane pola" className="grid gap-2 text-sm sm:grid-cols-2">
        {REQUIRED_CARD_FIELDS.map((field) => {
          const isMissing = missing.includes(field);
          const Icon = isMissing ? XIcon : CheckIcon;

          return (
            <li
              key={field}
              className={cn('flex items-center gap-2', isMissing && 'text-muted-foreground')}
            >
              <Icon
                aria-hidden
                className={cn('size-4', isMissing ? 'text-destructive' : 'text-accent-text')}
              />
              <span className="first-letter:uppercase">{REQUIRED_FIELD_LABELS[field]}</span>
              {isMissing && <span>(brak)</span>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
