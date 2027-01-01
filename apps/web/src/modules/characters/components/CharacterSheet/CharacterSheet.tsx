'use client';

import Link from 'next/link';
import { use } from 'react';

import { isCardWaiting, isStoryOpen } from '@mageguildwars/contracts';
import { getErrorMessage, useCharacterCard, useCurrentUser } from 'common/api';
import {
  BbCode,
  buttonVariants,
  CharacterStatusBadge,
  GuildName,
  UserImage,
} from 'common/components';
import { useIsHydrated } from 'common/hooks';
import { cn, getFullName } from 'common/utils';

import { CardNextStep } from '../CardNextStep';
import { CardSection } from '../CardSection';
import { CardTitles } from '../CardTitles';
import { RejectionNotice } from '../RejectionNotice';
import { WithdrawCardButton } from '../WithdrawCardButton';

type CharacterSheetProps = { params: Promise<{ characterId: string }> };

export function CharacterSheet({ params }: CharacterSheetProps) {
  const { characterId } = use(params);
  const isHydrated = useIsHydrated();
  const { data: user } = useCurrentUser();
  const { data: card, error } = useCharacterCard(characterId);

  // The card may already be cached before this boundary hydrates
  if (!isHydrated) {
    return null;
  }

  // An error also hides an old copy: the card may no longer be available to this reader
  if (!card || error) {
    return error && <p className="text-muted-foreground">{getErrorMessage(error)}</p>;
  }

  const { avatar, guildId, guildTitle, pd, rejectionReason, signature, status } = card;
  const isOwn = user?.activeCharacter?.id === characterId;
  const details = [
    { label: 'Data urodzenia', value: card.birthDate },
    { label: 'Pochodzenie', value: card.origin },
    {
      label: 'PD do wydania',
      value: pd && !isStoryOpen(status) && `${pd.available} / ${pd.total}`,
    },
  ].filter(({ value }) => value);
  const sections = [
    { nodes: card.appearance, title: 'Wygląd' },
    { nodes: card.personality, title: 'Charakter' },
    { nodes: card.backstory, title: 'Historia' },
    { nodes: card.trivia, title: 'Ciekawostki' },
  ];

  return (
    <>
      <header className="flex flex-col gap-6 border-b pb-8 sm:flex-row sm:gap-8">
        {avatar && (
          <UserImage
            address={avatar}
            alt={`Avatar postaci ${card.firstName}`}
            className="aspect-2/3 w-40 shrink-0 self-start rounded-lg border bg-muted object-cover text-xs sm:w-52"
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {status !== 'approved' && <CharacterStatusBadge status={status} />}
          <h1 className="text-4xl font-bold tracking-tighter wrap-anywhere sm:text-6xl">
            {getFullName(card)}
          </h1>
          {guildId && (
            <p className="wrap-anywhere">
              <Link
                href={`/guilds/${guildId}`}
                className="font-medium text-accent-text underline-offset-4 hover:underline"
              >
                <GuildName id={guildId} />
              </Link>
              {guildTitle && ` · ${guildTitle}`}
            </p>
          )}
          {card.titles.length > 0 && <CardTitles titles={card.titles} />}
          {details.length > 0 && (
            <dl className="flex flex-wrap gap-x-8 gap-y-3">
              {details.map(({ label, value }) => (
                <div key={label} className="min-w-0">
                  <dt className="font-mono text-xs text-muted-foreground uppercase">{label}</dt>
                  <dd className="wrap-anywhere">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {signature && (
            <div className="border-l-2 pl-4">
              <BbCode nodes={signature} />
            </div>
          )}
          {card.canEdit && (
            <Link
              href={`/characters/${characterId}/edit`}
              className={cn(buttonVariants({ variant: 'outline' }), 'h-10 self-start')}
            >
              Edytuj kartę
            </Link>
          )}
          {isOwn && isCardWaiting(status) && (
            <WithdrawCardButton characterId={characterId} status={status} />
          )}
        </div>
      </header>
      {rejectionReason && <RejectionNotice reason={rejectionReason} status={status} />}
      {isOwn && status === 'story_approved' && <CardNextStep characterId={characterId} />}
      {sections.map(
        ({ nodes, title }, index) =>
          nodes && <CardSection key={title} nodes={nodes} number={index + 1} title={title} />,
      )}
    </>
  );
}
