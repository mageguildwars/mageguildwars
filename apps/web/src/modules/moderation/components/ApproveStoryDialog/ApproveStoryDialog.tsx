'use client';

import { useState } from 'react';

import { STARTING_PD_MAX, startingPdSchema } from '@mageguildwars/contracts';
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
  TextField,
} from 'common/components';
import { useForm } from 'common/hooks';

type ApproveStoryDialogProps = { onApprove: (startingPd: number) => Promise<unknown> };

export function ApproveStoryDialog({ onApprove }: ApproveStoryDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { formError, getFieldProps, handleSubmit, isSubmitting, reset } = useForm({
    initialValues: { startingPd: '' },
    onSubmit: async ({ startingPd }) => {
      await onApprove(startingPd);
      setIsOpen(false);
    },
    schema: startingPdSchema,
  });

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    reset();
  };

  return (
    <AlertDialog onOpenChange={handleOpenChange} open={isOpen}>
      <AlertDialogTrigger render={<Button variant="outline" />}>
        Zatwierdź historię…
      </AlertDialogTrigger>
      <AlertDialogContent>
        <form className="grid gap-4" noValidate onSubmit={handleSubmit}>
          <AlertDialogHeader>
            <AlertDialogTitle>Zatwierdzić historię postaci?</AlertDialogTitle>
            <AlertDialogDescription>
              Gracz dostanie PD na start i nie zmieni już danych podstawowych. Do gry postać wejdzie
              dopiero po zatwierdzeniu całej karty. Tej decyzji nie można cofnąć.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {formError && <FormAlert>{formError}</FormAlert>}
          <TextField
            {...getFieldProps('startingPd')}
            autoComplete="off"
            hint={`Od 0 do ${STARTING_PD_MAX}.`}
            inputMode="numeric"
            label="PD na start"
          />
          <AlertDialogFooter>
            <AlertDialogCancel>Anuluj</AlertDialogCancel>
            <AlertDialogAction disabled={isSubmitting} type="submit">
              Zatwierdź
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
