import Link from 'next/link';
import type { ReactNode } from 'react';

import { Logo } from '../Logo';
import { buttonVariants } from '../ui';

type SiteHeaderProps = { accountMenu: ReactNode };

export function SiteHeader({ accountMenu }: SiteHeaderProps) {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-2 sm:gap-6">
          <Logo isCompactOnPhone />
          <nav aria-label="Główna">
            <Link
              href="/guilds"
              className={buttonVariants({ className: 'max-sm:px-1.5', variant: 'ghost' })}
            >
              Gildie
            </Link>
          </nav>
        </div>
        {accountMenu}
      </div>
    </header>
  );
}
