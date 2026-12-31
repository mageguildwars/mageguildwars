import type { ReactNode } from 'react';

import { Logo } from 'common/components';

type AuthShellProps = { children: ReactNode };

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="grid min-h-svh grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      <aside className="relative flex flex-col justify-between gap-10 overflow-hidden border-b px-4 py-6 sm:px-10 lg:border-r lg:border-b-0 lg:py-10">
        <Logo />
        <div className="hidden lg:block">
          <p className="text-7xl leading-[0.92] font-extrabold tracking-tighter">
            Twoja historia
            <br />w Fiore
          </p>
          <p className="mt-4 max-w-md text-muted-foreground">
            Pisana gra fabularna w świecie gildii magów. Piszesz posta, kiedy masz czas.
          </p>
        </div>
        <p className="hidden text-xs text-muted-foreground lg:block">
          Fanowska interpretacja uniwersum
        </p>
      </aside>
      <main className="flex items-center justify-center px-4 py-10 sm:px-10">
        <div className="flex w-full max-w-sm flex-col gap-5">{children}</div>
      </main>
    </div>
  );
}
