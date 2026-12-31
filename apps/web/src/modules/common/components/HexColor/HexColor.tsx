import type { CSSProperties, ReactNode } from 'react';

import { cn } from 'common/utils';

type HexColorProps = { children?: ReactNode; className: string; color: string };

/** The only place with an inline style: exposes any color as `--hex-readable`, adjusted to the theme */
export function HexColor({ children, className, color }: HexColorProps) {
  return (
    <span className={cn('hex-color', className)} style={{ '--hex': color } as CSSProperties}>
      {children}
    </span>
  );
}
