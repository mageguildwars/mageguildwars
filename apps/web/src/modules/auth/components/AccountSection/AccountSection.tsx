import type { ReactNode } from 'react';

type AccountSectionProps = { children: ReactNode; title: string };

export function AccountSection({ children, title }: AccountSectionProps) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border bg-card p-4 sm:p-6">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}
