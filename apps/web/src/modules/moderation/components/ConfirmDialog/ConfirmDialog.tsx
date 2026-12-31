'use client';

import { type ReactNode, useState } from 'react';

import { getErrorMessage } from 'common/api';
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
} from 'common/components';

type ConfirmDialogProps = {
  children: ReactNode;
  confirmLabel: string;
  isDisabled?: boolean;
  onConfirm: () => Promise<unknown>;
  title: string;
  triggerLabel: string;
  variant?: 'default' | 'destructive';
};

export function ConfirmDialog({
  children,
  confirmLabel,
  isDisabled,
  onConfirm,
  title,
  triggerLabel,
  variant = 'default',
}: ConfirmDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string>();

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    setError(undefined);
  };

  const confirm = async () => {
    setIsPending(true);
    setError(undefined);

    try {
      await onConfirm();
      setIsOpen(false);
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <AlertDialog onOpenChange={handleOpenChange} open={isOpen}>
      <AlertDialogTrigger
        disabled={isDisabled}
        render={<Button variant={variant === 'destructive' ? 'destructive' : 'outline'} />}
      >
        {triggerLabel}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{children}</AlertDialogDescription>
        </AlertDialogHeader>
        {error && <FormAlert>{error}</FormAlert>}
        <AlertDialogFooter>
          <AlertDialogCancel>Anuluj</AlertDialogCancel>
          <AlertDialogAction disabled={isPending} onClick={() => void confirm()} variant={variant}>
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
