import {
  EyeOffIcon,
  type LucideIcon,
  MapIcon,
  ShieldIcon,
  SparklesIcon,
  UsersIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';

import type { HiddenTag } from '@mageguildwars/contracts';

type HiddenFrameProps = {
  /** Left out when the reader may not see the fragment */
  children?: ReactNode;
  tag: HiddenTag;
};

const FRAMES: Record<HiddenTag, { audience: string; Icon: LucideIcon; label: string }> = {
  dla: {
    audience: 'wybrane postacie, autor, Mistrzowie Gry',
    Icon: UsersIcon,
    label: 'Treść dla wybranych postaci',
  },
  gildia: {
    audience: 'członkowie gildii, autor, Mistrzowie Gry',
    Icon: ShieldIcon,
    label: 'Treść dla członków gildii',
  },
  hide: { audience: 'autor', Icon: EyeOffIcon, label: 'Ukryta notatka' },
  mg: { audience: 'autor, Mistrzowie Gry', Icon: SparklesIcon, label: 'Treść dla Mistrzów Gry' },
  misja: { audience: 'Mistrzowie Gry', Icon: MapIcon, label: 'Informacje misji' },
};

export function HiddenFrame({ children, tag }: HiddenFrameProps) {
  const { audience, Icon, label } = FRAMES[tag];

  if (children === undefined) {
    return (
      <div className="my-2 flex items-center gap-2.5 rounded-lg border border-dashed border-muted-foreground bg-muted px-3 py-2.5 text-sm text-muted-foreground">
        <Icon aria-hidden className="size-4 shrink-0" />
        {label}
      </div>
    );
  }

  return (
    <div className="my-2 rounded-lg border border-accent-text bg-accent-text/5 px-3 py-2.5">
      <p className="flex items-center gap-2 font-mono text-xs font-semibold text-accent-text uppercase">
        <Icon aria-hidden className="size-3.5 shrink-0" />
        {label}
      </p>
      <p className="mb-1.5 text-xs text-muted-foreground">Widzą: {audience}</p>
      {children}
    </div>
  );
}
