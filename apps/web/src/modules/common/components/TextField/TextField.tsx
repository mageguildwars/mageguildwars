import type { ComponentProps } from 'react';

import { FormField, type FormFieldProps } from '../FormField';
import { Input } from '../ui';

type TextFieldProps = FormFieldProps & Omit<ComponentProps<'input'>, 'id'>;

export function TextField({ error, hint, label, labelAction, ...props }: TextFieldProps) {
  return (
    <FormField
      error={error}
      hint={hint}
      label={label}
      labelAction={labelAction}
      renderControl={(control) => <Input className="h-10" {...control} {...props} />}
    />
  );
}
