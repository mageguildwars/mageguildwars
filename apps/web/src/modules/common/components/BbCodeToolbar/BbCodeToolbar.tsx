'use client';

import {
  ALargeSmallIcon,
  AlignCenterIcon,
  AlignJustifyIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ChevronDownIcon,
  ChevronsUpDownIcon,
  EyeOffIcon,
  ImageIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  MinusIcon,
  QuoteIcon,
  StrikethroughIcon,
  TableIcon,
  UnderlineIcon,
} from 'lucide-react';
import type { RefObject } from 'react';

import { useCurrentUser, useGuilds } from 'common/api';

import { BbCodeColorPicker } from '../BbCodeColorPicker';
import { BbCodeToolbarButton } from '../BbCodeToolbarButton';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '../ui';
import { audience, link, list, rule, type Snippet, table, wrap } from './snippets';

type BbCodeToolbarProps = {
  /** The edited field; gets the focus back after a menu closes */
  focusRef: RefObject<HTMLTextAreaElement | null>;
  hasAuthor: boolean;
  isOwnText: boolean;
  onInsert: (snippet: Snippet) => void;
};

const STYLES = [
  { Icon: BoldIcon, label: 'Pogrubienie', snippet: wrap('[b]', '[/b]') },
  { Icon: ItalicIcon, label: 'Kursywa', snippet: wrap('[i]', '[/i]') },
  { Icon: UnderlineIcon, label: 'Podkreślenie', snippet: wrap('[u]', '[/u]') },
  { Icon: StrikethroughIcon, label: 'Przekreślenie', snippet: wrap('[s]', '[/s]') },
];

const SIZES = [
  { label: '1 — 50%', snippet: wrap('[size=1]', '[/size]') },
  { label: '2 — 75%', snippet: wrap('[size=2]', '[/size]') },
  { label: '3 — zwykły', snippet: wrap('[size=3]', '[/size]') },
  { label: '4 — 125%', snippet: wrap('[size=4]', '[/size]') },
  { label: '5 — 150%', snippet: wrap('[size=5]', '[/size]') },
];

const ALIGNMENTS = [
  { Icon: AlignLeftIcon, label: 'Do lewej', snippet: wrap('[align=left]', '[/align]') },
  { Icon: AlignCenterIcon, label: 'Do środka', snippet: wrap('[align=center]', '[/align]') },
  { Icon: AlignRightIcon, label: 'Do prawej', snippet: wrap('[align=right]', '[/align]') },
  { Icon: AlignJustifyIcon, label: 'Wyjustuj', snippet: wrap('[align=justify]', '[/align]') },
];

const BLOCKS = [
  { Icon: QuoteIcon, label: 'Cytat', snippet: wrap('[quote]', '[/quote]') },
  { Icon: ListIcon, label: 'Lista', snippet: list('[list]') },
  { Icon: ListOrderedIcon, label: 'Lista numerowana', snippet: list('[list=1]') },
  { Icon: LinkIcon, label: 'Link', snippet: link },
  { Icon: ImageIcon, label: 'Obrazek z linku', snippet: wrap('[img]', '[/img]') },
  { Icon: TableIcon, label: 'Tabela', snippet: table },
  { Icon: MinusIcon, label: 'Linia pozioma', snippet: rule },
  { Icon: ChevronsUpDownIcon, label: 'Spoiler', snippet: wrap('[spoiler]', '[/spoiler]') },
];

const HIDE = { label: 'Ukryta notatka', note: 'Widzi tylko autor' };
const MG = { label: 'Dla Mistrzów Gry', note: 'Widzą autor i Mistrzowie Gry' };
const CHARACTERS = {
  label: 'Dla wybranych postaci',
  note: 'Widzą wskazane postacie, autor i Mistrzowie Gry',
};
const MISSION = { label: 'Informacje misji', note: 'Widzą Mistrzowie Gry' };

export function BbCodeToolbar({ focusRef, hasAuthor, isOwnText, onInsert }: BbCodeToolbarProps) {
  const { data: user } = useCurrentUser();
  const { data: guilds = [] } = useGuilds();
  const canUseMission = isOwnText && (user?.permissions.includes('content.use.mission') ?? false);
  const hiddenTags = [
    ...(hasAuthor ? [{ ...HIDE, snippet: wrap('[hide]', '[/hide]') }] : []),
    { ...MG, snippet: wrap('[mg]', '[/mg]') },
    { ...CHARACTERS, snippet: audience },
    ...(canUseMission ? [{ ...MISSION, snippet: wrap('[misja]', '[/misja]') }] : []),
  ];

  return (
    <div aria-label="Formatowanie" className="flex flex-wrap items-center gap-0.5" role="group">
      {STYLES.map(({ Icon, label, snippet }) => (
        <BbCodeToolbarButton key={label} label={label} onClick={() => onInsert(snippet)}>
          <Icon aria-hidden />
        </BbCodeToolbarButton>
      ))}
      <BbCodeColorPicker
        focusRef={focusRef}
        onPick={(color) => onInsert(wrap(`[color=${color}]`, '[/color]'))}
      />
      <DropdownMenu>
        <DropdownMenuTrigger render={<BbCodeToolbarButton label="Rozmiar" />}>
          <ALargeSmallIcon aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-36" finalFocus={focusRef}>
          {SIZES.map(({ label, snippet }) => (
            <DropdownMenuItem key={label} onClick={() => onInsert(snippet)}>
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        <DropdownMenuTrigger render={<BbCodeToolbarButton label="Wyrównanie" />}>
          <AlignLeftIcon aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-36" finalFocus={focusRef}>
          {ALIGNMENTS.map(({ Icon, label, snippet }) => (
            <DropdownMenuItem key={label} onClick={() => onInsert(snippet)}>
              <Icon aria-hidden />
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {BLOCKS.map(({ Icon, label, snippet }) => (
        <BbCodeToolbarButton key={label} label={label} onClick={() => onInsert(snippet)}>
          <Icon aria-hidden />
        </BbCodeToolbarButton>
      ))}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button className="text-accent-text" type="button" variant="ghost" />}
        >
          <EyeOffIcon aria-hidden />
          Ukryj
          <ChevronDownIcon aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-60" finalFocus={focusRef}>
          {hiddenTags.map(({ label, note, snippet }) => (
            <DropdownMenuItem
              key={label}
              className="flex-col items-start gap-0"
              onClick={() => onInsert(snippet)}
            >
              {label}
              <span className="text-xs text-muted-foreground">{note}</span>
            </DropdownMenuItem>
          ))}
          {guilds.length > 0 && (
            <DropdownMenuGroup>
              <DropdownMenuLabel>Dla członków gildii</DropdownMenuLabel>
              {guilds.map(({ id, name }) => (
                <DropdownMenuItem
                  key={id}
                  onClick={() => onInsert(wrap(`[gildia=${id}]`, '[/gildia]'))}
                >
                  {name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
