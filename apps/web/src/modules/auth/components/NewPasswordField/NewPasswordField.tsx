'use client';

import { CheckIcon, CircleIcon } from 'lucide-react';
import { useState } from 'react';

import { PASSWORD_RULES } from '@mageguildwars/contracts';
import { Button, TextField } from 'common/components';
import type { FieldProps } from 'common/hooks';

type NewPasswordFieldProps = FieldProps & { label: string };

export function NewPasswordField(props: NewPasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  const rules = PASSWORD_RULES.map(({ label, test }) => ({ isMet: test(props.value), label }));

  return (
    <div className="flex flex-col gap-2">
      <TextField
        {...props}
        autoComplete="new-password"
        labelAction={
          <Button
            aria-pressed={isVisible}
            onClick={() => setIsVisible(!isVisible)}
            size="xs"
            variant="ghost"
          >
            {isVisible ? 'Ukryj' : 'Pokaż'}
          </Button>
        }
        type={isVisible ? 'text' : 'password'}
      />
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {rules.map(({ isMet, label }) => (
          <li key={label} className="flex items-center gap-1.5">
            {isMet ? (
              <CheckIcon aria-hidden className="size-3 text-accent-text" />
            ) : (
              <CircleIcon aria-hidden className="size-3" />
            )}
            {label}
            <span className="sr-only">{isMet ? '(spełnione)' : '(niespełnione)'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
