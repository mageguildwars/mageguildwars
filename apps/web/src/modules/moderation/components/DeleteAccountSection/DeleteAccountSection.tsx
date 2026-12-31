'use client';

import { useRouter } from 'next/navigation';

import { PanelSection } from 'common/components';

import { useDeleteAccount } from '../../api';
import { ConfirmDialog } from '../ConfirmDialog';

type DeleteAccountSectionProps = { accountId: string };

export function DeleteAccountSection({ accountId }: DeleteAccountSectionProps) {
  const router = useRouter();
  const deleteAccount = useDeleteAccount(accountId);

  const handleConfirm = async () => {
    await deleteAccount.mutateAsync();
    router.replace('/moderation/accounts');
  };

  return (
    <PanelSection title="Usunięcie konta">
      <p className="text-sm text-muted-foreground">
        Czyści dane logowania i wylogowuje właściciela. Postacie i posty zostają.
      </p>
      <div>
        <ConfirmDialog
          confirmLabel="Usuń konto"
          onConfirm={handleConfirm}
          title="Usunąć to konto?"
          triggerLabel="Usuń konto…"
          variant="destructive"
        >
          Tego nie da się cofnąć. Właściciel nie zaloguje się już na to konto, a imiona jego postaci
          pozostaną zajęte.
        </ConfirmDialog>
      </div>
    </PanelSection>
  );
}
