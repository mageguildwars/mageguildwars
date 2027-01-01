import { cn } from 'common/utils';

import type { CardStep } from '../CardForm/steps';

type CardStepListProps = {
  currentIndex: number;
  onSelect: (index: number) => void;
  steps: CardStep[];
  /** Steps with a field to correct */
  wrongSteps: CardStep[];
};

export function CardStepList({ currentIndex, onSelect, steps, wrongSteps }: CardStepListProps) {
  return (
    <ol aria-label="Części karty" className="flex flex-col gap-2 border-b pb-6 sm:flex-row">
      {steps.map((step, index) => {
        const isCurrent = index === currentIndex;
        const isWrong = wrongSteps.includes(step);

        return (
          <li key={step.id} className="flex-1">
            <button
              aria-current={isCurrent ? 'step' : undefined}
              className={cn(
                'flex min-h-11 w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm font-medium hover:bg-accent',
                isCurrent && 'border-accent-text bg-accent-text/5',
                isWrong && 'border-destructive',
              )}
              onClick={() => onSelect(index)}
              type="button"
            >
              <span aria-hidden className="font-mono text-xs text-accent-text">
                0{index + 1}
              </span>
              {step.label}
              {isWrong && <span className="ml-auto text-xs text-destructive">do poprawy</span>}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
