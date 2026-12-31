'use client';

import { useState } from 'react';

import { type EmailRequestInput, emailRequestSchema } from '@mageguildwars/contracts';
import { Button, TextField } from 'common/components';
import { useForm } from 'common/hooks';

import { FormAlert } from '../FormAlert';

type EmailRequestFormProps = {
  onSubmit: (input: EmailRequestInput) => Promise<unknown>;
  successMessage: string;
};

export function EmailRequestForm({ onSubmit, successMessage }: EmailRequestFormProps) {
  const [isSent, setIsSent] = useState(false);
  const { formError, getFieldProps, handleSubmit, isSubmitting } = useForm({
    initialValues: { email: '' },
    onSubmit: async (input) => {
      setIsSent(false);
      await onSubmit(input);
      setIsSent(true);
    },
    schema: emailRequestSchema,
  });

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      {formError && <FormAlert>{formError}</FormAlert>}
      {isSent && <FormAlert variant="default">{successMessage}</FormAlert>}
      <TextField {...getFieldProps('email')} autoComplete="email" label="E-mail" type="email" />
      <Button className="h-10" disabled={isSubmitting} type="submit">
        Wyślij link
      </Button>
    </form>
  );
}
