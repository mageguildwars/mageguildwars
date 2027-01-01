import { REQUIRED_CARD_FIELDS } from '@mageguildwars/contracts';

import { REQUIRED_FIELD_LABELS, type RequiredField } from './labels';

type CardCompletenessProps = { missing: RequiredField[] };

export function CardCompleteness({ missing }: CardCompletenessProps) {
  const total = REQUIRED_CARD_FIELDS.length;

  return (
    <aside className="flex flex-col gap-2 rounded-lg border bg-card p-4 text-sm">
      <h2 className="font-mono text-xs text-accent-text">KOMPLETNOŚĆ</h2>
      <p className="text-2xl font-bold tracking-tighter">
        {total - missing.length} / {total}
      </p>
      <p className="text-muted-foreground">
        {missing.length > 0
          ? `Brakuje: ${missing.map((field) => REQUIRED_FIELD_LABELS[field]).join(', ')}.`
          : 'Wszystkie wymagane pola są wypełnione.'}
      </p>
    </aside>
  );
}
