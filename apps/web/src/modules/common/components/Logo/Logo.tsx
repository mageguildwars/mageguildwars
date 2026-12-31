import Link from 'next/link';

export function Logo() {
  return (
    <Link href="/" className="flex w-fit items-center gap-2.5">
      <span
        aria-hidden
        className="flex size-8 items-center justify-center rounded-lg bg-primary font-mono text-xs font-extrabold text-primary-foreground"
      >
        MG
      </span>
      <span className="text-lg font-bold tracking-tight">MageGuildWars</span>
    </Link>
  );
}
