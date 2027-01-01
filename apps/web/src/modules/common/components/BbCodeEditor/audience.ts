/** Value of the `[dla=…]` tag that the cursor is in */
export type Audience = {
  /** Characters already chosen */
  ids: string[];
  /** Name being typed after "@", with the range to replace; `null` when nothing is being typed */
  mention: { end: number; query: string; start: number } | null;
};

const VALUE_BEFORE_CURSOR = /\[dla=([^\][\n]*)$/i;
const VALUE_AFTER_CURSOR = /^[^\][\n]*/;
const ID = /[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/gi;

/** A name may contain spaces, so only a comma or the end of the tag ends it */
export const getAudienceAt = (text: string, cursor: number): Audience | null => {
  const before = VALUE_BEFORE_CURSOR.exec(text.slice(0, cursor))?.[1];

  if (before === undefined) {
    return null;
  }

  const after = VALUE_AFTER_CURSOR.exec(text.slice(cursor))![0];
  const at = before.lastIndexOf('@');
  const isTyping = at > before.lastIndexOf(',');
  const unfinished = after.split(',')[0]!;
  const rest = isTyping
    ? `${before.slice(0, at)},${after.slice(unfinished.length)}`
    : before + after;

  return {
    ids: [...new Set(rest.toLowerCase().match(ID))],
    mention: isTyping
      ? {
          end: cursor + unfinished.length,
          query: (before.slice(at + 1) + unfinished).trim(),
          start: cursor - before.length + at,
        }
      : null,
  };
};

/** Adds the comma when "@" was typed right after the previous character */
export const toAudienceEntry = (text: string, start: number, id: string): string =>
  /[=,]\s*$/.test(text.slice(0, start)) ? id : `,${id}`;
