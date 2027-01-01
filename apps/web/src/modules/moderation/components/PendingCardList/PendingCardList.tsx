'use client';

import Link from 'next/link';

import { getErrorMessage, useCurrentUser, usePendingCards } from 'common/api';
import { Badge, buttonVariants, GuildName } from 'common/components';
import { useIsHydrated } from 'common/hooks';
import { cn, formatDate, getFullName } from 'common/utils';

export function PendingCardList() {
  const isHydrated = useIsHydrated();
  const { data: user } = useCurrentUser();
  const canReview = user?.permissions.includes('character.approve') ?? false;
  const { data: cards, error } = usePendingCards({ enabled: canReview });

  // The header may have cached the account before this page hydrates
  if (!isHydrated || user === undefined) {
    return null;
  }

  if (!canReview) {
    return (
      <p className="text-muted-foreground">Karty zatwierdzają Moderatorzy i Administratorzy.</p>
    );
  }

  if (error) {
    return <p className="text-muted-foreground">{getErrorMessage(error)}</p>;
  }

  if (cards?.length === 0) {
    return <p className="text-muted-foreground">Żadna karta nie czeka na zatwierdzenie.</p>;
  }

  return (
    cards && (
      <ul className="divide-y rounded-lg border">
        {cards.map((card) => (
          <li
            key={card.id}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3"
          >
            <div className="min-w-0">
              <Link
                href={`/characters/${card.id}`}
                className="font-medium wrap-anywhere underline-offset-4 hover:underline"
              >
                {getFullName(card)}
              </Link>
              <p className="text-sm wrap-anywhere text-muted-foreground">
                {card.guildId && <GuildName id={card.guildId} />}
              </p>
              <p className="font-mono text-xs text-muted-foreground">
                {formatDate(card.submittedAt)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                {card.stage === 'story' ? 'Historia' : 'Cała karta'}
              </Badge>
              {!card.canDecide && <Badge variant="outline">Twoje konto</Badge>}
              <Link
                href={`/profiles/${card.userId}`}
                className={buttonVariants({ variant: 'ghost' })}
              >
                Konto
              </Link>
              <Link
                href={`/characters/${card.id}`}
                className={cn(buttonVariants({ variant: 'outline' }))}
              >
                Sprawdź
              </Link>
            </div>
          </li>
        ))}
      </ul>
    )
  );
}
