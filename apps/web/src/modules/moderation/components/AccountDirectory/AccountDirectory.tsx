'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { ACCOUNTS_PAGE_SIZE } from '@mageguildwars/contracts';
import { getErrorMessage, useCurrentUser } from 'common/api';
import { Button } from 'common/components';
import { useIsHydrated } from 'common/hooks';

import { useAccounts } from '../../api';
import { AccountListItem } from '../AccountListItem';
import { AccountSearchForm } from '../AccountSearchForm';

const parsePage = (value: string | null) => {
  const page = Number(value);

  return Number.isInteger(page) && page > 0 ? page : 1;
};

export function AccountDirectory() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isHydrated = useIsHydrated();
  const { data: user } = useCurrentUser();

  const search = searchParams.get('search') ?? '';
  const page = parsePage(searchParams.get('page'));
  const canModerate = user?.permissions.includes('profile.edit.basic.other') ?? false;

  const { data, error } = useAccounts({ page, search }, { enabled: canModerate });

  const pageCount = Math.max(1, Math.ceil((data?.total ?? 0) / ACCOUNTS_PAGE_SIZE));

  // Kept in the address, so that coming back from a profile restores the same results
  const show = (next: { page: number; search: string }) => {
    const params = new URLSearchParams();

    if (next.search) {
      params.set('search', next.search);
    }

    if (next.page > 1) {
      params.set('page', String(next.page));
    }

    router.push(`/moderation/accounts?${params}`);
  };

  // The header may have cached the account before this boundary hydrates
  if (!isHydrated || user === undefined) {
    return null;
  }

  if (!canModerate) {
    return (
      <p className="text-muted-foreground">Lista kont jest dla Moderatorów i Administratorów.</p>
    );
  }

  return (
    <>
      <AccountSearchForm
        key={search}
        initialValue={search}
        onSearch={(value) => show({ page: 1, search: value })}
      />
      {error && <p className="text-muted-foreground">{getErrorMessage(error)}</p>}
      {data?.accounts.length === 0 && (
        <p className="text-muted-foreground">Nie znaleziono żadnego konta.</p>
      )}
      {data && data.accounts.length > 0 && (
        <ul className="divide-y rounded-lg border">
          {data.accounts.map((account) => (
            <AccountListItem key={account.id} account={account} />
          ))}
        </ul>
      )}
      {data && (pageCount > 1 || page > 1) && (
        <nav aria-label="Strony listy kont" className="flex items-center justify-between gap-4">
          <Button
            disabled={page <= 1}
            onClick={() => show({ page: Math.min(page - 1, pageCount), search })}
            variant="outline"
          >
            Poprzednia
          </Button>
          <p className="font-mono text-xs text-muted-foreground">
            {page} / {pageCount}
          </p>
          <Button
            disabled={page >= pageCount}
            onClick={() => show({ page: page + 1, search })}
            variant="outline"
          >
            Następna
          </Button>
        </nav>
      )}
    </>
  );
}
