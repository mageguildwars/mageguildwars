import { Suspense } from 'react';

import { VerifyEmail } from '../../components';
import type { LinkSearchParams } from '../../models';

type VerifyEmailPageProps = { searchParams: LinkSearchParams };

export function VerifyEmailPage({ searchParams }: VerifyEmailPageProps) {
  return (
    <Suspense>
      <VerifyEmail searchParams={searchParams} />
    </Suspense>
  );
}
