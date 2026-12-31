export const HIDDEN_TAGS = ['hide', 'mg', 'misja', 'dla', 'gildia'] as const;

export type HiddenTag = (typeof HIDDEN_TAGS)[number];

export const BB_SIZES = [1, 2, 3, 4, 5] as const;

export type BbSize = (typeof BB_SIZES)[number];

export const BB_ALIGNMENTS = ['left', 'center', 'right', 'justify'] as const;

export type BbAlignment = (typeof BB_ALIGNMENTS)[number];

type WithChildren = { children: BbNode[] };

type Parent<Props> = Props & WithChildren;

/** `audience` holds ids of characters (`dla`) or of a guild (`gildia`) */
export type HiddenNode = Parent<{ audience: string[]; tag: HiddenTag; type: 'hidden' }>;

export type BbParentNode =
  | HiddenNode
  | Parent<{ align: BbAlignment; type: 'align' }>
  | Parent<{ author: string | null; type: 'quote' }>
  | Parent<{ color: string; type: 'color' }>
  | Parent<{ isHeader: boolean; type: 'cell' }>
  | Parent<{ isOrdered: boolean; type: 'list' }>
  | Parent<{ size: BbSize; type: 'size' }>
  | Parent<{ title: string | null; type: 'spoiler' }>
  | Parent<{ type: 'bold' | 'italic' | 'item' | 'row' | 'strike' | 'table' | 'underline' }>
  | Parent<{ type: 'link'; url: string }>;

export type BbNode =
  | BbParentNode
  | { tag: HiddenTag; type: 'locked' }
  | { text: string; type: 'text' }
  | { type: 'image'; url: string }
  | { type: 'rule' };
