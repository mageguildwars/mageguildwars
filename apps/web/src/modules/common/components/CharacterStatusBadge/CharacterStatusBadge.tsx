import type { ComponentProps } from 'react';

import type { CharacterStatus } from '@mageguildwars/contracts';

import { Badge } from '../ui';

type CharacterStatusBadgeProps = { status: CharacterStatus };

const STATUSES: Record<
  CharacterStatus,
  { label: string; variant: ComponentProps<typeof Badge>['variant'] }
> = {
  approved: { label: 'Zatwierdzona', variant: 'secondary' },
  draft: { label: 'Szkic', variant: 'outline' },
  final_pending: { label: 'Karta oczekuje', variant: 'outline' },
  pending: { label: 'Historia oczekuje', variant: 'outline' },
  rejected: { label: 'Odrzucona', variant: 'destructive' },
  story_approved: { label: 'Historia zatwierdzona', variant: 'secondary' },
};

export function CharacterStatusBadge({ status }: CharacterStatusBadgeProps) {
  const { label, variant } = STATUSES[status];

  return <Badge variant={variant}>{label}</Badge>;
}
