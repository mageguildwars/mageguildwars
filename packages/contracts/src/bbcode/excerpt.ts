import type { BbNode } from './nodes.js';

const INLINE_TYPES: ReadonlySet<BbNode['type']> = new Set([
  'bold',
  'color',
  'italic',
  'link',
  'size',
  'strike',
  'underline',
]);

const toPlainText = (nodes: BbNode[]): string =>
  nodes
    .map((node) => {
      if (node.type === 'text') {
        return node.text;
      }

      // Fragments that not everybody sees, or that wait for a click, stay out
      if (!('children' in node) || node.type === 'hidden' || node.type === 'spoiler') {
        return ' ';
      }

      const text = toPlainText(node.children);

      return INLINE_TYPES.has(node.type) ? text : ` ${text} `;
    })
    .join('');

/** Beginning of a text without formatting, cut between words */
export const getBbCodeExcerpt = (nodes: BbNode[], maxLength: number): string => {
  const text = toPlainText(nodes).replace(/\s+/g, ' ').trim();

  if (text.length <= maxLength) {
    return text;
  }

  const cut = text.slice(0, maxLength);

  return `${text[maxLength] === ' ' ? cut : cut.replace(/\s\S*$/, '')}…`;
};
