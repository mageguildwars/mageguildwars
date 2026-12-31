import type { AccountSummary } from '@mageguildwars/contracts';
import { Badge } from 'common/components';

type AccountStateBadgesProps = {
  account: Pick<AccountSummary, 'isBanned' | 'isEmailVerified' | 'isRestricted'>;
};

export function AccountStateBadges({ account }: AccountStateBadgesProps) {
  const { isBanned, isEmailVerified, isRestricted } = account;

  return (
    <div className="flex flex-wrap gap-1.5">
      {isBanned && <Badge variant="destructive">Zbanowane</Badge>}
      {isRestricted && <Badge variant="outline">Blokady</Badge>}
      {!isEmailVerified && <Badge variant="outline">Niepotwierdzone</Badge>}
      {!isBanned && !isRestricted && isEmailVerified && <Badge variant="secondary">Aktywne</Badge>}
    </div>
  );
}
