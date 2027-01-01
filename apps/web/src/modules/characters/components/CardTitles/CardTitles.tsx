'use client';

import type { CharacterTitle } from '@mageguildwars/contracts';
import {
  badgeVariants,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from 'common/components';
import { cn } from 'common/utils';

type CardTitlesProps = { titles: CharacterTitle[] };

export function CardTitles({ titles }: CardTitlesProps) {
  return (
    <ul aria-label="Tytuły" className="flex flex-wrap gap-2">
      {titles.map(({ description, id, name }) => (
        <li key={id} className="max-w-full">
          <Popover>
            <PopoverTrigger
              className={cn(
                badgeVariants({ variant: 'outline' }),
                'h-auto min-h-7 max-w-full cursor-pointer px-3 text-left wrap-anywhere whitespace-normal hover:bg-muted',
              )}
            >
              {name}
            </PopoverTrigger>
            <PopoverContent align="start">
              <PopoverTitle>{name}</PopoverTitle>
              <PopoverDescription className="wrap-anywhere">{description}</PopoverDescription>
            </PopoverContent>
          </Popover>
        </li>
      ))}
    </ul>
  );
}
