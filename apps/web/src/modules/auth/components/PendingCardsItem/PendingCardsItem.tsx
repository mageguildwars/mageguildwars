'use client';

import Link from 'next/link';

import { usePendingCards } from 'common/api';
import { Badge, DropdownMenuItem } from 'common/components';

/** Rendered inside an open dropdown menu */
export function PendingCardsItem() {
  const { data: cards = [] } = usePendingCards({ enabled: true });

  return (
    <DropdownMenuItem render={<Link href="/moderation/cards" />}>
      Karty do zatwierdzenia
      {cards.length > 0 && <Badge className="ml-auto">{cards.length}</Badge>}
    </DropdownMenuItem>
  );
}
