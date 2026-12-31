import { Suspense } from 'react';

import { ResetPasswordForm } from '../../components';
import type { LinkSearchParams } from '../../models';

type ResetPasswordPageProps = { searchParams: LinkSearchParams };

export function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  return (
    <Suspense>
      <ResetPasswordForm searchParams={searchParams} />
    </Suspense>
  );
}
