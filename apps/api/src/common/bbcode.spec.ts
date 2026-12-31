import {
  BB_MAX_DEPTH,
  createBbCodeSchema,
  getBbCodeError,
  type HiddenNode,
  parseBbCode,
  redactBbCode,
} from '@mageguildwars/contracts';

const ID = '0b6f1c52-6a0e-4a53-9d0a-0d8f6c1f2a11';
const OTHER_ID = '7d1f8c0e-1b7b-4b57-8f0e-5a3c9b2d4e22';

const text = (value: string) => ({ text: value, type: 'text' });

const nodesOf = (source: string) => parseBbCode(source).nodes;

const readAs = (source: string, canSee: (fragment: HiddenNode) => boolean) =>
  JSON.stringify(redactBbCode(nodesOf(source), canSee));

const readAsGuest = (source: string) => readAs(source, () => false);

describe('parseBbCode', () => {
  it.each([
    ['[b]x[/b]', { type: 'bold' }],
    ['[I]x[/i]', { type: 'italic' }],
    ['[u]x[/u]', { type: 'underline' }],
    ['[s]x[/s]', { type: 'strike' }],
    ['[color=red]x[/color]', { color: '#fb2c36', type: 'color' }],
    ['[color=#FF2056]x[/color]', { color: '#ff2056', type: 'color' }],
    ['[color=#f05]x[/color]', { color: '#ff0055', type: 'color' }],
    ['[size=5]x[/size]', { size: 5, type: 'size' }],
    ['[align=justify]x[/align]', { align: 'justify', type: 'align' }],
    ['[quote]x[/quote]', { author: null, type: 'quote' }],
    ['[quote=Natsu Dragneel]x[/quote]', { author: 'Natsu Dragneel', type: 'quote' }],
    ['[spoiler=Finał]x[/spoiler]', { title: 'Finał', type: 'spoiler' }],
    ['[url=https://a.test/b?c=1]x[/url]', { type: 'link', url: 'https://a.test/b?c=1' }],
    ['[hide]x[/hide]', { audience: [], tag: 'hide', type: 'hidden' }],
    ['[mg]x[/mg]', { audience: [], tag: 'mg', type: 'hidden' }],
    ['[misja]x[/misja]', { audience: [], tag: 'misja', type: 'hidden' }],
    [`[dla=${ID}, ${OTHER_ID}]x[/dla]`, { audience: [ID, OTHER_ID], tag: 'dla', type: 'hidden' }],
    [`[gildia=${ID}]x[/gildia]`, { audience: [ID], tag: 'gildia', type: 'hidden' }],
  ])('reads %s', (source, node) => {
    expect(parseBbCode(source)).toEqual({
      nodes: [{ ...node, children: [text('x')] }],
      problems: [],
    });
  });

  it('reads an image and a horizontal rule', () => {
    expect(parseBbCode('a[hr]\n[img]https://a.test/b.png[/img]')).toEqual({
      nodes: [text('a'), { type: 'rule' }, { type: 'image', url: 'https://a.test/b.png' }],
      problems: [],
    });
  });

  it('reads nested lists', () => {
    expect(parseBbCode('[list]\n[*]a\n[*]b[list=1][*]c[/list]\n[/list]')).toEqual({
      nodes: [
        {
          children: [
            { children: [text('a')], type: 'item' },
            {
              children: [
                text('b'),
                {
                  children: [{ children: [text('c')], type: 'item' }],
                  isOrdered: true,
                  type: 'list',
                },
              ],
              type: 'item',
            },
          ],
          isOrdered: false,
          type: 'list',
        },
      ],
      problems: [],
    });
  });

  it('reads a table and ignores whitespace between its cells', () => {
    expect(parseBbCode('[table]\n[tr] [th]a[/th]\n[td]b[/td] [/tr]\n[/table]')).toEqual({
      nodes: [
        {
          children: [
            {
              children: [
                { children: [text('a')], isHeader: true, type: 'cell' },
                { children: [text('b')], isHeader: false, type: 'cell' },
              ],
              type: 'row',
            },
          ],
          type: 'table',
        },
      ],
      problems: [],
    });
  });

  it('drops only the line breaks that belong to block tags', () => {
    expect(nodesOf('a\n[quote]\nb\n\nc\n[/quote]\nd')).toEqual([
      text('a\n'),
      { author: null, children: [text('b\n\nc')], type: 'quote' },
      text('d'),
    ]);
  });

  it.each(['[foo]x[/foo]', '[constructor]', 'tab[0]', '<b>x</b>', '[', '[]', '[b'])(
    'leaves "%s" as plain text',
    (source) => {
      expect(parseBbCode(source)).toEqual({ nodes: [text(source)], problems: [] });
    },
  );

  it.each([
    '[url=javascript:alert(1)]x[/url]',
    '[url=data:text/html,x]x[/url]',
    '[url=/account]x[/url]',
    '[img]javascript:alert(1)[/img]',
    '[color=red;display:none]x[/color]',
    '[color=constructor]x[/color]',
    '[size=6]x[/size]',
    '[align=top]x[/align]',
  ])('keeps %s as text and reports it', (source) => {
    const { nodes, problems } = parseBbCode(source);

    expect(nodes).toEqual([text(source)]);
    expect(problems).not.toHaveLength(0);
  });

  it.each([
    ['nested tags', '[b]'.repeat(16_000)],
    ['unfinished tags', '[color='.repeat(7_000)],
    ['spaces inside a tag', `[b${' '.repeat(50_000)}`],
    ['spaces in an image', `[img]${' '.repeat(50_000)}`],
    ['closing tags', '[/b]'.repeat(12_000)],
  ])('reads a long text full of %s quickly', (_name, source) => {
    const startedAt = performance.now();
    parseBbCode(source);

    expect(performance.now() - startedAt).toBeLessThan(1_000);
  });
});

describe('getBbCodeError', () => {
  it.each([
    ['[b][i]tekst[/i][/b]', null],
    ['tekst z [nieznanym] znacznikiem', null],
    ['[b]tekst', 'Wiersz 1: znacznik [b] nie ma zamknięcia.'],
    ['a\nb[/i]', 'Wiersz 2: znacznik [/i] nie ma otwarcia.'],
    ['[b][i]tekst[/b][/i]', 'Wiersz 1: znacznik [i] trzeba zamknąć przed [/b].'],
    ['[color=foo]x[/color]', 'Wiersz 1: znacznik [color] ma nieprawidłową wartość.'],
    ['[*]x', 'Wiersz 1: znacznik [*] działa tylko bezpośrednio w [list].'],
    ['[td]x[/td]', 'Wiersz 1: znacznik [td] działa tylko bezpośrednio w [tr].'],
    ['[list]x[/list]', 'Wiersz 1: w [list] można umieścić tylko [*].'],
    ['[dla=Natsu]x[/dla]', 'Wiersz 1: znacznik [dla] ma nieprawidłową wartość.'],
  ])('checks "%s"', (source, message) => {
    expect(getBbCodeError(source)).toBe(message);
  });

  it('limits nesting', () => {
    const nest = (depth: number) => '[b]'.repeat(depth) + '[/b]'.repeat(depth);

    expect(getBbCodeError(nest(BB_MAX_DEPTH))).toBeNull();
    expect(getBbCodeError(nest(BB_MAX_DEPTH + 1))).toContain('zagnieżdżony za głęboko');
  });

  it('allows [hide] only in a text with an author', () => {
    const source = '[b][hide]x[/hide][/b]';

    expect(getBbCodeError(source)).toBeNull();
    expect(getBbCodeError(source, { hasAuthor: false })).toContain('nie ma autora');
    expect(getBbCodeError('[mg]x[/mg]', { hasAuthor: false })).toBeNull();
  });
});

describe('createBbCodeSchema', () => {
  const schema = createBbCodeSchema({ maxLength: 10 });

  it('counts a line break as one character', () => {
    expect(schema.parse(' 1234\r\n6789\r\n')).toBe('1234\n6789');
    expect(schema.parse('12345\r\n7890')).toHaveLength(10);
  });

  it('rejects a text that is too long or malformed', () => {
    expect(schema.safeParse('x'.repeat(11)).error?.issues[0]?.message).toContain('najwyżej 10');
    expect(schema.safeParse('[b]x').error?.issues[0]?.message).toContain('nie ma zamknięcia');
  });
});

describe('redactBbCode', () => {
  it.each([
    '[hide]SEKRET[/hide]',
    '[HIDE]SEKRET[/HIDE]',
    '[hide ]SEKRET[/hide]',
    '[mg]SEKRET[/mg]',
    '[misja]SEKRET[/misja]',
    `[dla=${ID}]SEKRET[/dla]`,
    `[gildia=${ID}]SEKRET[/gildia]`,
    '[hide][mg]SEKRET[/mg] SEKRET[/hide]',
    '[b][quote=x][hide]SEKRET[/hide][/quote][/b]',
    '[list][*]a[hide]SEKRET[/hide][/list]',
    '[table][tr][td][hide]SEKRET[/hide][/td][/tr][/table]',
    '[hide][url=https://sekret.test/SEKRET]x[/url][img]https://a.test/SEKRET[/img][/hide]',
    '[hide][spoiler=SEKRET]x[/spoiler][quote=SEKRET]x[/quote][/hide]',
    // Malformed texts never reach the database, but an import could skip the validation
    '[hide]SEKRET',
    '[hide]a[/mg]SEKRET',
    '[b][hide]a[/b]SEKRET[/hide]',
    '[hide][b]a[/hide]SEKRET',
    '[list][*][hide]a[*]SEKRET[/list]SEKRET',
    '[hide=x]SEKRET[/hide]',
    '[dla]SEKRET[/dla]',
    '[dla=]SEKRET[/dla]',
    '[dla=Natsu]SEKRET[/dla]',
    `[dla=${ID},]SEKRET[/dla]`,
    `[gildia=${ID},${OTHER_ID}]SEKRET[/gildia]`,
    '[dla=Natsu[b]]SEKRET[/dla]',
    '[dla=Natsu\n]SEKRET[/dla]',
    '[table][hide]SEKRET[/hide][/table]',
    '[table][hide=x]SEKRET[/hide][/table]',
    '[img][hide]SEKRET[/hide][/img]',
    '[url=https://a.test/[hide]SEKRET[/hide]]x[/url]',
    `${'[b]'.repeat(BB_MAX_DEPTH)}[hide]SEKRET[/hide]`,
    `${'[b]'.repeat(BB_MAX_DEPTH + 5)}[hide]SEKRET[/hide]${'[/b]'.repeat(BB_MAX_DEPTH + 5)}`,
  ])('sends nothing hidden from %s', (source) => {
    const result = readAsGuest(source);

    expect(result).not.toMatch(/sekret/i);
    expect(result).not.toContain(ID);
    expect(result).not.toContain('Natsu');
  });

  it('leaves an empty frame and the text around it', () => {
    expect(redactBbCode(nodesOf('a [mg]b[/mg] c'), () => false)).toEqual([
      text('a '),
      { tag: 'mg', type: 'locked' },
      text(' c'),
    ]);
  });

  it('requires access to every tag on the way', () => {
    const source = '[mg]MISTRZ [hide]AUTOR[/hide][/mg] [hide]NOTATKA [mg]INNE[/mg][/hide]';
    const result = readAs(source, ({ tag }) => tag === 'mg');

    expect(result).toContain('MISTRZ');
    expect(result).not.toMatch(/AUTOR|NOTATKA|INNE/);
  });

  it('decides about each fragment by its audience', () => {
    const source = `[dla=${ID}]DLA NATSU[/dla][dla=${OTHER_ID}]DLA LUCY[/dla]`;
    const result = readAs(source, ({ audience }) => audience.includes(ID));

    expect(result).toContain('DLA NATSU');
    expect(result).not.toContain('DLA LUCY');
    expect(result).not.toContain(OTHER_ID);
  });
});
