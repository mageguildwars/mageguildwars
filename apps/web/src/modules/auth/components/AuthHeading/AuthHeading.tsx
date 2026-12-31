import type { ReactNode } from 'react';

type AuthHeadingProps = { children?: ReactNode; title: string };

export function AuthHeading({ children, title }: AuthHeadingProps) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      {children && <p className="text-sm text-muted-foreground">{children}</p>}
    </div>
  );
}
