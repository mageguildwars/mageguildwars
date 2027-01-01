'use client';

import { useDeleteCharacter } from '../../api';
import { ConfirmDialog } from '../ConfirmDialog';

type DeleteCharacterDialogProps = {
  character: { firstName: string; id: string };
  onDeleted?: () => void;
};

export function DeleteCharacterDialog({ character, onDeleted }: DeleteCharacterDialogProps) {
  const deleteCharacter = useDeleteCharacter(character.id);

  const handleConfirm = async () => {
    await deleteCharacter.mutateAsync();
    onDeleted?.();
  };

  return (
    <ConfirmDialog
      confirmLabel="Usuń postać"
      onConfirm={handleConfirm}
      title={`Usunąć postać ${character.firstName}?`}
      triggerLabel="Usuń…"
      variant="destructive"
    >
      Tego nie da się cofnąć. Właściciel straci dostęp do postaci, a jej imię będzie mógł przyjąć
      ktoś inny.
    </ConfirmDialog>
  );
}
