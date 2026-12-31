import type { ComponentProps } from 'react';

import { FormField, type FormFieldProps } from '../FormField';
import { NativeSelect } from '../ui';

type SelectFieldProps = FormFieldProps & Omit<ComponentProps<'select'>, 'id' | 'size'>;

export function SelectField({ error, hint, label, labelAction, ...props }: SelectFieldProps) {
  return (
    <FormField
      error={error}
      hint={hint}
      label={label}
      labelAction={labelAction}
      renderControl={(control) => (
        <NativeSelect className="w-full [&_select]:h-10" {...control} {...props} />
      )}
    />
  );
}
