import type { ReactNode } from 'react';

import { Logo } from '../Logo';

type SiteHeaderProps = { accountMenu: ReactNode };

export function SiteHeader({ accountMenu }: SiteHeaderProps) {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo isCompactOnPhone />
        {accountMenu}
      </div>
    </header>
  );
}
