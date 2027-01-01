'use client';

import Link from 'next/link';

import { getErrorMessage } from 'common/api';
import { buttonVariants } from 'common/components';
import { formatCharacterCount } from 'common/utils';

import { useTitles } from '../../api';

export function TitleList() {
  const { data: titles, error } = useTitles();

  return (
    <>
      <Link
        href="/moderation/titles/new"
        className={buttonVariants({ className: 'h-10 self-start' })}
      >
        Nowy tytuł
      </Link>
      {error && !titles && <p className="text-muted-foreground">{getErrorMessage(error)}</p>}
      {titles?.length === 0 && (
        <p className="text-muted-foreground">Nie ma jeszcze żadnego tytułu.</p>
      )}
      {titles && titles.length > 0 && (
        <ul className="divide-y rounded-lg border">
          {titles.map(({ description, holderCount, id, name }) => (
            <li
              key={id}
              className="relative flex flex-col gap-1 px-4 py-3 hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <div className="min-w-0">
                <Link
                  href={`/moderation/titles/${id}`}
                  className="font-medium wrap-anywhere underline-offset-4 after:absolute after:inset-0 hover:underline"
                >
                  {name}
                </Link>
                <p className="text-sm wrap-anywhere text-muted-foreground">{description}</p>
              </div>
              <p className="shrink-0 font-mono text-xs text-muted-foreground uppercase">
                {formatCharacterCount(holderCount)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
