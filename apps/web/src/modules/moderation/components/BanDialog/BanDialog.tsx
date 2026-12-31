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

import { useBanAccount } from '../../api';

type BanDialogProps = { accountId: string };

export function BanDialog({ accountId }: BanDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const banAccount = useBanAccount(accountId);
  const { formError, getFieldProps, handleSubmit, isSubmitting, reset } = useForm({
    initialValues: { reason: '' },
    onSubmit: async (input) => {
      await banAccount.mutateAsync(input);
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
      <AlertDialogTrigger render={<Button className="self-start" variant="destructive" />}>
        Zbanuj konto…
      </AlertDialogTrigger>
      <AlertDialogContent>
        <form className="grid gap-4" noValidate onSubmit={handleSubmit}>
          <AlertDialogHeader>
            <AlertDialogTitle>Zbanować to konto?</AlertDialogTitle>
            <AlertDialogDescription>
              Ban działa od razu na wszystkie postacie konta, do czasu zdjęcia.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {formError && <FormAlert>{formError}</FormAlert>}
          <TextAreaField
            {...getFieldProps('reason')}
            hint="Zobaczy go właściciel konta."
            label="Powód"
          />
          <AlertDialogFooter>
            <AlertDialogCancel>Anuluj</AlertDialogCancel>
            <AlertDialogAction disabled={isSubmitting} type="submit" variant="destructive">
              Zbanuj
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
