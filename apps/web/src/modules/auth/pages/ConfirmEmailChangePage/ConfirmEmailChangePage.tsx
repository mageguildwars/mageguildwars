import { Suspense } from 'react';

import { ConfirmEmailChange } from '../../components';
import type { LinkSearchParams } from '../../models';

type ConfirmEmailChangePageProps = { searchParams: LinkSearchParams };

export function ConfirmEmailChangePage({ searchParams }: ConfirmEmailChangePageProps) {
  return (
    <Suspense>
      <ConfirmEmailChange searchParams={searchParams} />
    </Suspense>
  );
}
