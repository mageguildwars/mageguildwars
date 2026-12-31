import { BB_ALIGNMENTS, BB_SIZES, type BbParentNode, HIDDEN_TAGS } from './nodes.js';

export const BB_COLOR_NAMES: Record<string, string> = {
  blue: '#2b7fff',
  gray: '#6a7282',
  green: '#00c950',
  orange: '#ff6900',
  pink: '#f6339a',
  purple: '#ad46ff',
  red: '#fb2c36',
  teal: '#00bba7',
  yellow: '#f0b100',
};

/** `#rgb`, `#rrggbb` or a known name turned into a lowercase `#rrggbb` */
export const parseBbColor = (value: string): string | null => {
  const color = value.trim().toLowerCase();

  if (Object.hasOwn(BB_COLOR_NAMES, color)) {
    return BB_COLOR_NAMES[color]!;
  }

  if (/^#[0-9a-f]{3}$/.test(color)) {
    return color.replace(/[0-9a-f]/g, '$&$&');
  }

  return /^#[0-9a-f]{6}$/.test(color) ? color : null;
};

export const parseHttpUrl = (value: string): string | null => {
  if (!URL.canParse(value)) {
    return null;
  }

  const { href, protocol } = new URL(value);

  return protocol === 'http:' || protocol === 'https:' ? href : null;
};

const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const parseIds = (value: string | undefined): string[] | null => {
  const ids = (value ?? '').split(',').map((id) => id.trim().toLowerCase());

  return ids.every((id) => UUID.test(id)) ? ids : null;
};

/** Creates an empty node from the value after `=`, or `null` when the value is wrong */
type NodeFactory = (value: string | undefined) => BbParentNode | null;

const withoutValue =
  (create: () => BbParentNode): NodeFactory =>
  (value) =>
    value === undefined ? create() : null;

export const PARENT_TAGS: Record<string, NodeFactory> = {
  align: (value) => {
    const align = BB_ALIGNMENTS.find((name) => name === value?.trim().toLowerCase());

    return align ? { align, children: [], type: 'align' } : null;
  },
  b: withoutValue(() => ({ children: [], type: 'bold' })),
  color: (value) => {
    const color = value === undefined ? null : parseBbColor(value);

    return color ? { children: [], color, type: 'color' } : null;
  },
  dla: (value) => {
    const audience = parseIds(value);

    return audience && { audience, children: [], tag: 'dla', type: 'hidden' };
  },
  gildia: (value) => {
    const audience = parseIds(value);

    return audience?.length === 1
      ? { audience, children: [], tag: 'gildia', type: 'hidden' }
      : null;
  },
  hide: withoutValue(() => ({ audience: [], children: [], tag: 'hide', type: 'hidden' })),
  i: withoutValue(() => ({ children: [], type: 'italic' })),
  list: (value) =>
    value === undefined || value === '1'
      ? { children: [], isOrdered: value === '1', type: 'list' }
      : null,
  mg: withoutValue(() => ({ audience: [], children: [], tag: 'mg', type: 'hidden' })),
  misja: withoutValue(() => ({ audience: [], children: [], tag: 'misja', type: 'hidden' })),
  quote: (value) => ({ author: value?.trim() || null, children: [], type: 'quote' }),
  s: withoutValue(() => ({ children: [], type: 'strike' })),
  size: (value) => {
    const size = BB_SIZES.find((step) => String(step) === value?.trim());

    return size ? { children: [], size, type: 'size' } : null;
  },
  spoiler: (value) => ({ children: [], title: value?.trim() || null, type: 'spoiler' }),
  table: withoutValue(() => ({ children: [], type: 'table' })),
  td: withoutValue(() => ({ children: [], isHeader: false, type: 'cell' })),
  th: withoutValue(() => ({ children: [], isHeader: true, type: 'cell' })),
  tr: withoutValue(() => ({ children: [], type: 'row' })),
  u: withoutValue(() => ({ children: [], type: 'underline' })),
  url: (value) => {
    const url = value === undefined ? null : parseHttpUrl(value);

    return url ? { children: [], type: 'link', url } : null;
  },
};

/** Tags that take whole lines, so a line break next to them is not a part of the text */
export const BLOCK_TAGS: ReadonlySet<string> = new Set([
  '*',
  'align',
  'hr',
  'list',
  'quote',
  'spoiler',
  'table',
  'td',
  'th',
  'tr',
  ...HIDDEN_TAGS,
]);
