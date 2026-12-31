import { UserImage } from 'common/components';
import { cn } from 'common/utils';

type GuildCrestProps = { className?: string; crest: string; name: string };

export function GuildCrest({ className, crest, name }: GuildCrestProps) {
  return (
    <UserImage
      address={crest}
      alt={`Herb gildii ${name}`}
      className={cn('shrink-0 rounded-lg border bg-muted object-contain text-xs', className)}
    />
  );
}
