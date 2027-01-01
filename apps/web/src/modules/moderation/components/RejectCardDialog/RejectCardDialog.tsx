'use client';

import { useState } from 'react';

import { moderationReasonSchema } from '@mageguildwars/contracts';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  FormAlert,
  TextAreaField,
} from 'common/components';
import { useForm } from 'common/hooks';

type RejectCardDialogProps = { onReject: (reason: string) => Promise<unknown> };

export function RejectCardDialog({ onReject }: RejectCardDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { formError, getFieldProps, handleSubmit, isSubmitting, reset } = useForm({
    initialValues: { reason: '' },
    onSubmit: async ({ reason }) => {
      await onReject(reason);
      setIsOpen(false);
    },
    schema: moderationReasonSchema,
  });

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    reset();
  };

  return (
    <AlertDialog onOpenChange={handleOpenChange} open={isOpen}>
      <AlertDialogTrigger render={<Button variant="destructive" />}>Odrzuć…</AlertDialogTrigger>
      <AlertDialogContent>
        <form className="grid gap-4" noValidate onSubmit={handleSubmit}>
          <AlertDialogHeader>
            <AlertDialogTitle>Odrzucić tę kartę?</AlertDialogTitle>
            <AlertDialogDescription>
              Gracz będzie mógł ją poprawić i wysłać ponownie.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {formError && <FormAlert>{formError}</FormAlert>}
          <TextAreaField
            {...getFieldProps('reason')}
            hint="Zobaczy go gracz i obsługa."
            label="Powód"
          />
          <AlertDialogFooter>
            <AlertDialogCancel>Anuluj</AlertDialogCancel>
            <AlertDialogAction disabled={isSubmitting} type="submit" variant="destructive">
              Odrzuć
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
