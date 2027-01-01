import { REQUIRED_CARD_FIELDS } from '@mageguildwars/contracts';

type RequiredField = (typeof REQUIRED_CARD_FIELDS)[number];

type CardCompletenessProps = { missing: RequiredField[] };

const LABELS: Record<RequiredField, string> = {
  appearance: 'wygląd',
  avatar: 'avatar',
  backstory: 'historia',
  birthDate: 'data urodzenia',
  firstName: 'imię',
  guildId: 'gildia',
  origin: 'pochodzenie',
  personality: 'charakter',
};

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
          ? `Brakuje: ${missing.map((field) => LABELS[field]).join(', ')}.`
          : 'Wszystkie wymagane pola są wypełnione.'}
      </p>
    </aside>
  );
}
