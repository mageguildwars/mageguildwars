/** Text put in place of the selection, with the part of it that stays selected */
export type Insertion = { end: number; start: number; text: string };

export type Snippet = (selected: string) => Insertion;

export const wrap =
  (opening: string, closing: string): Snippet =>
  (selected) => ({
    end: opening.length + selected.length,
    start: opening.length,
    text: `${opening}${selected}${closing}`,
  });

const insertBefore = (before: string, after: string): Insertion => ({
  end: before.length,
  start: before.length,
  text: `${before}${after}`,
});

/** Every selected line becomes an item */
export const list =
  (opening: string): Snippet =>
  (selected) =>
    insertBefore(`${opening}\n[*]${selected.split('\n').join('\n[*]')}`, '\n[/list]');

/** A selected address becomes a link to itself; otherwise the cursor waits where the address goes */
export const link: Snippet = (selected) =>
  /^https?:\/\/\S+$/.test(selected)
    ? wrap(`[url=${selected}]`, '[/url]')(selected)
    : insertBefore('[url=https://', `]${selected}[/url]`);

/** The cursor waits after "@" for a name of the first character */
export const audience: Snippet = (selected) => insertBefore('[dla=@', `]${selected}[/dla]`);

export const table: Snippet = (selected) =>
  insertBefore(
    `[table]\n[tr][th]${selected}`,
    '[/th][th][/th][/tr]\n[tr][td][/td][td][/td][/tr]\n[/table]',
  );

export const rule: Snippet = (selected) => insertBefore(`${selected}[hr]`, '');
