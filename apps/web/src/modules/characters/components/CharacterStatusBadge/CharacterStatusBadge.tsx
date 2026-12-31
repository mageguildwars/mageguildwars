import type { ComponentProps } from 'react';

import type { CharacterStatus } from '@mageguildwars/contracts';
import { Badge } from 'common/components';

type CharacterStatusBadgeProps = { status: CharacterStatus };

const STATUSES: Record<
  CharacterStatus,
  { label: string; variant: ComponentProps<typeof Badge>['variant'] }
> = {
  approved: { label: 'Zatwierdzona', variant: 'secondary' },
  draft: { label: 'Szkic', variant: 'outline' },
  pending: { label: 'Oczekuje', variant: 'outline' },
  rejected: { label: 'Odrzucona', variant: 'destructive' },
};

export function CharacterStatusBadge({ status }: CharacterStatusBadgeProps) {
  const { label, variant } = STATUSES[status];

  return <Badge variant={variant}>{label}</Badge>;
}
