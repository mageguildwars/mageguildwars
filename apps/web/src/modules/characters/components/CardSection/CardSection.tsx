import type { BbNode } from '@mageguildwars/contracts';
import { BbCode } from 'common/components';

type CardSectionProps = { nodes: BbNode[]; number: number; title: string };

export function CardSection({ nodes, number, title }: CardSectionProps) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-baseline gap-3 text-2xl font-bold tracking-tight">
        <span aria-hidden className="font-mono text-xs font-normal text-accent-text">
          0{number}
        </span>
        {title}
      </h2>
      <BbCode nodes={nodes} />
    </section>
  );
}
