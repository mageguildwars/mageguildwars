import type { ReactNode } from 'react';

import { getPermissionLabel, type Restriction } from '@mageguildwars/contracts';
import { formatDate } from 'common/utils';

type RestrictionListProps = {
  /** Controls placed at the end of a row */
  renderAction?: (restriction: Restriction) => ReactNode;
  restrictions: Restriction[];
};

export function RestrictionList({ renderAction, restrictions }: RestrictionListProps) {
  return (
    <ul className="divide-y rounded-lg border">
      {restrictions.map((restriction) => (
        <li
          key={restriction.permission}
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3"
        >
          <div className="min-w-0">
            <p className="font-medium">{getPermissionLabel(restriction.permission)}</p>
            <p className="text-sm break-words">{restriction.reason}</p>
            <p className="font-mono text-xs text-muted-foreground">
              {formatDate(restriction.createdAt)}
            </p>
          </div>
          {renderAction?.(restriction)}
        </li>
      ))}
    </ul>
  );
}
