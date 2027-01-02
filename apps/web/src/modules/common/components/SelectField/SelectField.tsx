'use client';

import type { FieldProps } from '../../hooks/useForm';
import { FormField, type FormFieldProps } from '../FormField';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui';

type SelectFieldProps = FormFieldProps &
  Pick<FieldProps, 'name' | 'value'> &
  Partial<Pick<FieldProps, 'onChange'>> & {
    disabled?: boolean;
    options: { label: string; value: string }[];
    placeholder: string;
  };

export function SelectField({
  disabled,
  error,
  hint,
  label,
  labelAction,
  name,
  onChange,
  options,
  placeholder,
  value,
}: SelectFieldProps) {
  // Without its option, which may still be loading, the value would show as a raw identifier
  const selected = options.some((option) => option.value === value) ? value : null;

  return (
    <FormField
      error={error}
      hint={hint}
      label={label}
      labelAction={labelAction}
      renderControl={(control) => (
        <Select
          disabled={disabled}
          items={options}
          name={name}
          onValueChange={(next) => onChange?.({ target: { value: next ?? '' } })}
          value={selected}
        >
          <SelectTrigger
            className="w-full disabled:bg-input/50 data-[size=default]:h-10 dark:disabled:bg-input/80"
            {...control}
          >
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {/* Long labels would be cut off on a phone */}
                <span className="whitespace-normal">{option.label}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    />
  );
}
