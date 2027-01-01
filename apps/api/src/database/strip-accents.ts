import { type SQL, sql, type SQLWrapper } from '@mageguildwars/db';

/** Lets "ryu" find "Ryū"; "ł" is a letter of its own, so it has to be replaced separately */
export const stripAccents = (text: SQLWrapper | string): SQL =>
  sql`translate(regexp_replace(normalize(${text}::text, NFD), '[\\u0300-\\u036f]', '', 'g'), 'łŁ', 'lL')`;
