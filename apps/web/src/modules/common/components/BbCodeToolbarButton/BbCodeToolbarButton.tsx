import type { ComponentProps } from 'react';

import { Button } from '../ui';

type BbCodeToolbarButtonProps = Omit<ComponentProps<typeof Button>, 'aria-label' | 'title'> & {
  label: string;
};

export function BbCodeToolbarButton({ label, ...props }: BbCodeToolbarButtonProps) {
  return (
    <Button aria-label={label} size="icon" title={label} type="button" variant="ghost" {...props} />
  );
}
