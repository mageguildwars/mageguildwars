import type { ReactNode } from 'react';

import { Alert, AlertDescription } from 'common/components';

type FormAlertProps = { children: ReactNode; variant?: 'default' | 'destructive' };

export function FormAlert({ children, variant = 'destructive' }: FormAlertProps) {
  return (
    <Alert role={variant === 'default' ? 'status' : 'alert'} variant={variant}>
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}
