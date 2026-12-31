import type { BbAlignment, BbNode, BbSize } from '@mageguildwars/contracts';

import { HexColor } from '../HexColor';
import { HiddenFrame } from '../HiddenFrame';

type BbCodeNodeProps = { node: BbNode };

// Relative to the page and not to the parent, so nested sizes do not multiply
const SIZES: Record<BbSize, string> = {
  1: 'text-[0.5rem]',
  2: 'text-xs',
  3: 'text-base',
  4: 'text-xl',
  5: 'text-2xl',
};

const ALIGNMENTS: Record<BbAlignment, string> = {
  center: 'text-center',
  justify: 'text-justify',
  left: 'text-left',
  right: 'text-right',
};

export function BbCodeNode({ node }: BbCodeNodeProps) {
  const children =
    'children' in node &&
    node.children.map((child, index) => <BbCodeNode key={index} node={child} />);

  switch (node.type) {
    case 'align':
      return <div className={ALIGNMENTS[node.align]}>{children}</div>;
    case 'bold':
      return <strong>{children}</strong>;
    case 'cell':
      return node.isHeader ? (
        <th className="border bg-muted px-3 py-1.5 text-left font-semibold">{children}</th>
      ) : (
        <td className="border px-3 py-1.5 align-top">{children}</td>
      );
    case 'color':
      return (
        <HexColor className="text-(--hex-readable)" color={node.color}>
          {children}
        </HexColor>
      );
    case 'hidden':
      return <HiddenFrame tag={node.tag}>{children}</HiddenFrame>;
    case 'image':
      return (
        // eslint-disable-next-line @next/next/no-img-element -- any host is allowed, so the optimizer cannot be used
        <img
          alt="Obrazek"
          className="inline-block max-w-full"
          loading="lazy"
          referrerPolicy="no-referrer"
          src={node.url}
        />
      );
    case 'italic':
      return <em>{children}</em>;
    case 'item':
      return <li>{children}</li>;
    case 'link':
      return (
        <a
          className="text-accent-text underline underline-offset-4"
          href={node.url}
          rel="nofollow ugc noopener noreferrer"
          target="_blank"
        >
          {children}
        </a>
      );
    case 'list':
      return node.isOrdered ? (
        <ol className="my-2 list-decimal pl-6">{children}</ol>
      ) : (
        <ul className="my-2 list-disc pl-6">{children}</ul>
      );
    case 'locked':
      return <HiddenFrame tag={node.tag} />;
    case 'quote':
      return (
        <blockquote className="my-2 rounded-r-lg border-l-2 border-accent-text bg-muted px-3 py-2">
          {node.author && <p className="mb-1 text-sm font-semibold">{node.author}</p>}
          {children}
        </blockquote>
      );
    case 'row':
      return <tr>{children}</tr>;
    case 'rule':
      return <hr className="my-3" />;
    case 'size':
      return <span className={SIZES[node.size]}>{children}</span>;
    case 'spoiler':
      return (
        <details className="my-2 rounded-lg border bg-muted">
          <summary className="cursor-pointer px-3 py-2.5 text-sm font-semibold">
            {node.title ?? 'Spoiler'}
          </summary>
          <div className="px-3 pb-3">{children}</div>
        </details>
      );
    case 'strike':
      return <s>{children}</s>;
    case 'table':
      return (
        <div className="my-2 overflow-x-auto">
          <table className="border-collapse">
            <tbody>{children}</tbody>
          </table>
        </div>
      );
    case 'text':
      return node.text;
    case 'underline':
      return <u>{children}</u>;
  }
}
