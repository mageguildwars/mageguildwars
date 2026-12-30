import { type ComponentProps, type ReactNode, useId } from 'react';

import { Field, FieldDescription, FieldError, FieldLabel, Input } from '../ui';

type TextFieldProps = Omit<ComponentProps<'input'>, 'id'> & {
  error?: string;
  hint?: ReactNode;
  label: string;
  /** Placed next to the label, e.g. a link */
  labelAction?: ReactNode;
};

export function TextField({ error, hint, label, labelAction, ...props }: TextFieldProps) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');

  return (
    <Field data-invalid={error ? true : undefined}>
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {labelAction}
      </div>
      <Input
        aria-describedby={describedBy || undefined}
        aria-invalid={error ? true : undefined}
        className="h-10"
        id={id}
        {...props}
      />
      {hint && (
        <FieldDescription id={`${id}-hint`} className="text-xs">
          {hint}
        </FieldDescription>
      )}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </Field>
  );
}
