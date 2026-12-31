import { type ReactNode, useId } from 'react';

import { Field, FieldDescription, FieldError, FieldLabel } from '../ui';

type ControlProps = {
  'aria-describedby': string | undefined;
  'aria-invalid': true | undefined;
  id: string;
};

export type FormFieldProps = {
  error?: string;
  hint?: ReactNode;
  label: string;
  /** Placed next to the label, e.g. a link */
  labelAction?: ReactNode;
};

type FormFieldShellProps = FormFieldProps & {
  renderControl: (props: ControlProps) => ReactNode;
};

/** Label, hint and error around any control; use it through TextField, TextAreaField or SelectField */
export function FormField({ error, hint, label, labelAction, renderControl }: FormFieldShellProps) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');

  return (
    <Field data-invalid={error ? true : undefined}>
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {labelAction}
      </div>
      {renderControl({
        'aria-describedby': describedBy || undefined,
        'aria-invalid': error ? true : undefined,
        id,
      })}
      {hint && (
        <FieldDescription id={`${id}-hint`} className="text-xs">
          {hint}
        </FieldDescription>
      )}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </Field>
  );
}
