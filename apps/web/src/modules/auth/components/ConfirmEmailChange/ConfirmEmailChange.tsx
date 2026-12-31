'use client';

import Link from 'next/link';
import { use } from 'react';

import { getErrorMessage } from 'common/api';
import { Button, buttonVariants } from 'common/components';

import { useConfirmEmailChange } from '../../api';
import type { LinkSearchParams } from '../../models';
import { AuthHeading } from '../AuthHeading';
import { FormAlert } from '../FormAlert';

type ConfirmEmailChangeProps = { searchParams: LinkSearchParams };

export function ConfirmEmailChange({ searchParams }: ConfirmEmailChangeProps) {
  const { token } = use(searchParams);
  const confirm = useConfirmEmailChange();

  if (confirm.isSuccess) {
    return (
      <>
        <AuthHeading title="Adres zmieniony">
          Od teraz logujesz się nowym adresem i na niego będziemy pisać.
        </AuthHeading>
        <Link href="/" className={buttonVariants({ className: 'h-10' })}>
          Przejdź do strony głównej
        </Link>
      </>
    );
  }

  // Confirmed with a click, not on load: mail scanners open links and would use them up
  if (typeof token === 'string' && !confirm.isError) {
    return (
      <>
        <AuthHeading title="Potwierdź nowy adres">
          Po potwierdzeniu stary adres przestanie działać przy logowaniu.
        </AuthHeading>
        <Button
          className="h-10"
          disabled={confirm.isPending}
          onClick={() => confirm.mutate({ token })}
        >
          Potwierdź adres
        </Button>
      </>
    );
  }

  return (
    <>
      <AuthHeading title="Adres nie został zmieniony">
        Nowy link wyślesz w ustawieniach konta.
      </AuthHeading>
      <FormAlert>
        {confirm.isError ? getErrorMessage(confirm.error) : 'Link jest niepełny.'}
      </FormAlert>
      <Link href="/account" className={buttonVariants({ className: 'h-10' })}>
        Ustawienia konta
      </Link>
    </>
  );
}
