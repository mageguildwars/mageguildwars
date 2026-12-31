import type { ComponentProps } from 'react';

import { FormField, type FormFieldProps } from '../FormField';
import { Textarea } from '../ui';

type TextAreaFieldProps = FormFieldProps & Omit<ComponentProps<'textarea'>, 'id'>;

export function TextAreaField({ error, hint, label, labelAction, ...props }: TextAreaFieldProps) {
  return (
    <FormField
      error={error}
      hint={hint}
      label={label}
      labelAction={labelAction}
      renderControl={(control) => <Textarea {...control} {...props} />}
    />
  );
}
