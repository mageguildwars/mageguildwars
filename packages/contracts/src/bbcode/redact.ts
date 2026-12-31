import type { BbNode, HiddenNode } from './nodes.js';

/** Replaces every fragment the reader may not see with an empty frame that names neither content nor audience */
export const redactBbCode = (
  nodes: BbNode[],
  canSee: (fragment: HiddenNode) => boolean,
): BbNode[] =>
  nodes.map((node) => {
    if (node.type === 'hidden' && !canSee(node)) {
      return { tag: node.tag, type: 'locked' };
    }

    return 'children' in node ? { ...node, children: redactBbCode(node.children, canSee) } : node;
  });

export const listHiddenFragments = (nodes: BbNode[]): HiddenNode[] =>
  nodes.flatMap((node) => {
    const nested = 'children' in node ? listHiddenFragments(node.children) : [];

    return node.type === 'hidden' ? [node, ...nested] : nested;
  });
