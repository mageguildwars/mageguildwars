import { type BbNode, type BbParentNode, HIDDEN_TAGS, type HiddenTag } from './nodes.js';
import { BLOCK_TAGS, PARENT_TAGS, parseHttpUrl } from './tags.js';

export type BbProblem = { index: number; message: string };

export type ParsedBbCode = { nodes: BbNode[]; problems: BbProblem[] };

type Frame = { index: number; node: BbParentNode; tag: string };

export const BB_MAX_DEPTH = 20;

// The value excludes "[" so that text full of unfinished tags is still read in linear time.
// The last alternative catches a hiding tag with a broken value, which must not pass as plain text.
const TOKEN = new RegExp(
  String.raw`\[(?<slash>\/?)(?<name>[a-z]+|\*)(?:=(?<value>[^\][\n]*)|[ \t]*)\]|\[(?<broken>${HIDDEN_TAGS.join('|')})=`,
  'gi',
);

const IMAGE_CONTENT = /\s*([^\][\s]+)\s*\[\/img\]/iy;

/** Tags with children limited to one type; anything else inside is dropped */
const ONLY_CHILDREN: Record<string, { tags: string; type: BbNode['type'] }> = {
  list: { tags: '[*]', type: 'item' },
  table: { tags: '[tr]', type: 'row' },
  tr: { tags: '[td] i [th]', type: 'cell' },
};

const REQUIRED_PARENTS: Record<string, string> = { td: 'tr', th: 'tr', tr: 'table' };

const isHiddenTag = (tag: string): tag is HiddenTag => HIDDEN_TAGS.some((name) => name === tag);

/**
 * Turns BBCode into a tree and never fails: ordinary mistakes stay visible as plain text,
 * while a mistake in a hiding tag hides everything up to the end of the text.
 */
export const parseBbCode = (input: string): ParsedBbCode => {
  const source = input.replaceAll('\r\n', '\n');
  const nodes: BbNode[] = [];
  const problems: BbProblem[] = [];
  const stack: Frame[] = [];
  let position = 0;

  const report = (index: number, message: string) => {
    problems.push({ index, message });
  };

  const append = (node: BbNode, index: number) => {
    const parent = stack.at(-1);
    const only = parent && ONLY_CHILDREN[parent.tag];

    if (only && node.type !== only.type) {
      if (node.type !== 'text' || node.text.trim()) {
        report(index, `w [${parent.tag}] można umieścić tylko ${only.tags}`);
      }

      return;
    }

    const siblings = parent ? parent.node.children : nodes;
    const previous = siblings.at(-1);

    if (node.type === 'text' && previous?.type === 'text') {
      previous.text += node.text;
    } else {
      siblings.push(node);
    }
  };

  const appendText = (start: number, end: number) => {
    if (end > start) {
      append({ text: source.slice(start, end), type: 'text' }, start);
    }
  };

  const open = (tag: string, node: BbParentNode, index: number) => {
    append(node, index);
    stack.push({ index, node, tag });
  };

  const close = () => {
    const { node, tag } = stack.pop()!;
    const last = node.children.at(-1);

    if (BLOCK_TAGS.has(tag) && last?.type === 'text' && last.text.endsWith('\n')) {
      last.text = last.text.slice(0, -1);

      if (!last.text) {
        node.children.pop();
      }
    }
  };

  const skipLineBreak = () => {
    if (source[position] === '\n') {
      position += 1;
    }
  };

  const hideRest = (tag: HiddenTag, index: number, message: string) => {
    report(index, message);
    const children: BbNode[] = [{ text: source.slice(index), type: 'text' }];
    append({ audience: [], children, tag, type: 'hidden' }, index);
    position = source.length;
  };

  /** Returns false when the tag has to stay in the text as it was written */
  const handleOpening = (tag: string, value: string | undefined, index: number): boolean => {
    if (tag === 'hr' && value === undefined) {
      append({ type: 'rule' }, index);
      return true;
    }

    if (tag === 'img' && value === undefined) {
      IMAGE_CONTENT.lastIndex = position;
      const url = parseHttpUrl(IMAGE_CONTENT.exec(source)?.[1] ?? '');

      if (url) {
        append({ type: 'image', url }, index);
        position = IMAGE_CONTENT.lastIndex;
        return true;
      }
    }

    if (tag === '*' && value === undefined) {
      if (stack.at(-1)?.tag === '*') {
        close();
      }

      if (stack.at(-1)?.tag !== 'list') {
        report(index, 'znacznik [*] działa tylko bezpośrednio w [list]');
        return false;
      }

      open(tag, { children: [], type: 'item' }, index);
      return true;
    }

    const node = Object.hasOwn(PARENT_TAGS, tag) ? PARENT_TAGS[tag]!(value) : null;

    if (!node) {
      const message = `znacznik [${tag}] ma nieprawidłową wartość`;

      if (isHiddenTag(tag)) {
        hideRest(tag, index, message);
        return true;
      }

      report(index, message);
      return false;
    }

    if (stack.length >= BB_MAX_DEPTH) {
      const message = `znacznik [${tag}] jest zagnieżdżony za głęboko (najwyżej ${BB_MAX_DEPTH} poziomów)`;

      if (isHiddenTag(tag)) {
        hideRest(tag, index, message);
        return true;
      }

      report(index, message);
      return false;
    }

    const requiredParent = REQUIRED_PARENTS[tag];

    if (requiredParent && stack.at(-1)?.tag !== requiredParent) {
      report(index, `znacznik [${tag}] działa tylko bezpośrednio w [${requiredParent}]`);
      return false;
    }

    if (tag === 'url' && stack.some((frame) => frame.tag === 'url')) {
      report(index, 'link nie może zawierać innego linku');
      return false;
    }

    open(tag, node, index);
    return true;
  };

  const handleClosing = (tag: string, index: number): boolean => {
    // [*] has no closing tag of its own, so it ends together with the list
    const top = stack.findLast((frame) => frame.tag !== '*');

    if (top?.tag === tag) {
      if (stack.at(-1) !== top) {
        close();
      }

      close();
      return true;
    }

    const isOpenBelow = stack.some((frame) => frame.tag === tag);
    report(
      index,
      top && isOpenBelow
        ? `znacznik [${top.tag}] trzeba zamknąć przed [/${tag}]`
        : `znacznik [/${tag}] nie ma otwarcia`,
    );
    return false;
  };

  while (position < source.length) {
    TOKEN.lastIndex = position;
    const match = TOKEN.exec(source);

    if (!match) {
      appendText(position, source.length);
      break;
    }

    const { broken, name, slash, value } = match.groups!;
    const tag = (broken ?? name!).toLowerCase();
    const isKnown = tag === '*' || tag === 'hr' || tag === 'img' || Object.hasOwn(PARENT_TAGS, tag);

    appendText(position, match.index);
    position = TOKEN.lastIndex;

    if (broken) {
      hideRest(tag as HiddenTag, match.index, `znacznik [${tag}] ma nieprawidłową wartość`);
      break;
    }

    const isHandled =
      isKnown && (slash ? handleClosing(tag, match.index) : handleOpening(tag, value, match.index));

    if (!isHandled) {
      appendText(match.index, TOKEN.lastIndex);
    } else if (BLOCK_TAGS.has(tag)) {
      skipLineBreak();
    }
  }

  for (const { index, tag } of stack) {
    if (tag !== '*') {
      report(index, `znacznik [${tag}] nie ma zamknięcia`);
    }
  }

  while (stack.length > 0) {
    close();
  }

  return { nodes, problems };
};
