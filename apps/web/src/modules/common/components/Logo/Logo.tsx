import Link from 'next/link';

import { cn } from 'common/utils';

type LogoProps = {
  /** Leaves only the sign on phones, where the name would push out the rest of the row */
  isCompactOnPhone?: boolean;
};

export function Logo({ isCompactOnPhone = false }: LogoProps) {
  return (
    <Link href="/" className="flex w-fit shrink-0 items-center gap-2.5">
      <span
        aria-hidden
        className="flex size-8 items-center justify-center rounded-lg bg-primary font-mono text-xs font-extrabold text-primary-foreground"
      >
        MG
      </span>
      <span
        className={cn('text-lg font-bold tracking-tight', isCompactOnPhone && 'max-sm:sr-only')}
      >
        MageGuildWars
      </span>
    </Link>
  );
}
