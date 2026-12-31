import Link from 'next/link';

import { type AccountSummary, ROLE_NAMES } from '@mageguildwars/contracts';

import { AccountStateBadges } from '../AccountStateBadges';

type AccountListItemProps = { account: AccountSummary };

export function AccountListItem({ account }: AccountListItemProps) {
  const { characters, email, id, login, rank } = account;

  return (
    <li className="relative flex flex-col gap-2 px-4 py-3 hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="min-w-0">
        <Link
          href={`/profiles/${id}`}
          className="font-medium break-all underline-offset-4 after:absolute after:inset-0 hover:underline"
        >
          {login ?? 'Konto Google'}
        </Link>
        <p className="text-sm break-all text-muted-foreground">{email}</p>
        <p className="text-sm break-words">
          {characters.map(({ firstName }) => firstName).join(', ') || 'Bez postaci'}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
        <p className="font-mono text-xs text-muted-foreground uppercase">{ROLE_NAMES[rank]}</p>
        <AccountStateBadges account={account} />
      </div>
    </li>
  );
}
