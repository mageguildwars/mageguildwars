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

import { CharacterNames } from '../CharacterNames';
import { GuildName } from '../GuildName';

type HiddenFrameProps = {
  /** Ids of characters or of a guild; the API sends them only to those who see the fragment */
  audience?: string[];
  /** Left out when the reader may not see the fragment */
  children?: ReactNode;
  tag: HiddenTag;
};

const FRAMES: Record<HiddenTag, { Icon: LucideIcon; label: string; readers: string }> = {
  dla: {
    readers: 'autor, Mistrzowie Gry',
    Icon: UsersIcon,
    label: 'Treść dla wybranych postaci',
  },
  gildia: {
    readers: 'autor, Mistrzowie Gry',
    Icon: ShieldIcon,
    label: 'Treść dla członków gildii',
  },
  hide: { readers: 'autor', Icon: EyeOffIcon, label: 'Ukryta notatka' },
  mg: { readers: 'autor, Mistrzowie Gry', Icon: SparklesIcon, label: 'Treść dla Mistrzów Gry' },
  misja: { readers: 'Mistrzowie Gry', Icon: MapIcon, label: 'Informacje misji' },
};

export function HiddenFrame({ audience = [], children, tag }: HiddenFrameProps) {
  const { Icon, label, readers } = FRAMES[tag];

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
      <p className="mb-1.5 text-xs text-muted-foreground">
        Widzą:{' '}
        {tag === 'dla' && (
          <>
            <CharacterNames ids={audience} />,{' '}
          </>
        )}
        {tag === 'gildia' &&
          audience.map((id) => (
            <span key={id}>
              członkowie gildii <GuildName id={id} />,{' '}
            </span>
          ))}
        {readers}
      </p>
      {children}
    </div>
  );
}
