'use client';

import { useRouter } from 'next/navigation';

import { PanelSection } from 'common/components';
import { formatCharacterCount } from 'common/utils';

import { useDeleteTitle } from '../../api';
import { ConfirmDialog } from '../ConfirmDialog';

type DeleteTitleSectionProps = { holderCount: number; titleId: string };

export function DeleteTitleSection({ holderCount, titleId }: DeleteTitleSectionProps) {
  const router = useRouter();
  const deleteTitle = useDeleteTitle(titleId);

  const handleConfirm = async () => {
    await deleteTitle.mutateAsync();
    router.replace('/moderation/titles');
  };

  return (
    <PanelSection title="Usunięcie tytułu">
      <p className="text-sm text-muted-foreground">Tytuł zniknie też z kart postaci.</p>
      <div>
        <ConfirmDialog
          confirmLabel="Usuń tytuł"
          onConfirm={handleConfirm}
          title="Usunąć ten tytuł?"
          triggerLabel="Usuń tytuł…"
          variant="destructive"
        >
          Tego nie da się cofnąć.{' '}
          {holderCount > 0
            ? `Tytuł straci ${formatCharacterCount(holderCount)}.`
            : 'Nikt nie ma teraz tego tytułu.'}
        </ConfirmDialog>
      </div>
    </PanelSection>
  );
}
