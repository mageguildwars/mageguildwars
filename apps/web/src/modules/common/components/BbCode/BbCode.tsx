import type { BbNode } from '@mageguildwars/contracts';

import { BbCodeNode } from '../BbCodeNode';

type BbCodeProps = { nodes: BbNode[] };

/** Shows a parsed text; what the reader may not see has to be removed from `nodes` by the API */
export function BbCode({ nodes }: BbCodeProps) {
  return (
    <div className="text-base wrap-anywhere whitespace-pre-wrap">
      {nodes.map((node, index) => (
        <BbCodeNode key={index} node={node} />
      ))}
    </div>
  );
}
