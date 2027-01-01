'use client';

import { useRouter } from 'next/navigation';
import { use } from 'react';

import { useCharacterCard } from 'common/api';
import { PanelSection } from 'common/components';
import { useIsHydrated } from 'common/hooks';
import { formatDate } from 'common/utils';

import { useApproveCard, useApproveStory, useRejectCard } from '../../api';
import { ApproveStoryDialog } from '../ApproveStoryDialog';
import { ConfirmDialog } from '../ConfirmDialog';
import { RejectCardDialog } from '../RejectCardDialog';

type CardModerationProps = { params: Promise<{ characterId: string }> };

/** Decision about a waiting card; the API says who may make it */
export function CardModeration({ params }: CardModerationProps) {
  const { characterId } = use(params);
  const router = useRouter();
  const isHydrated = useIsHydrated();
  const { data: card, error } = useCharacterCard(characterId);
  const approveCard = useApproveCard(characterId);
  const approveStory = useApproveStory(characterId);
  const rejectCard = useRejectCard(characterId);

  // The card may already be cached before this boundary hydrates
  if (!isHydrated || error || !card?.review) {
    return null;
  }

  const { canDecide, stage, submittedAt } = card.review;
  const isStory = stage === 'story';

  const approve = async () => {
    await approveCard.mutateAsync({ submittedAt });
    router.push('/moderation/cards');
  };

  const approveWithPd = async (startingPd: number) => {
    await approveStory.mutateAsync({ startingPd, submittedAt });
    router.push('/moderation/cards');
  };

  const reject = async (reason: string) => {
    await rejectCard.mutateAsync({ reason, submittedAt });
    router.push('/moderation/cards');
  };

  return (
    <PanelSection title={isStory ? 'Decyzja o historii' : 'Decyzja o całej karcie'}>
      <p className="text-sm text-muted-foreground">Karta wysłana {formatDate(submittedAt)}.</p>
      {canDecide ? (
        <div className="flex flex-wrap gap-3">
          {isStory ? (
            <ApproveStoryDialog onApprove={approveWithPd} />
          ) : (
            <ConfirmDialog
              confirmLabel="Zatwierdź"
              onConfirm={approve}
              title="Zatwierdzić całą kartę?"
              triggerLabel="Zatwierdź kartę…"
            >
              Kartę zobaczą wszyscy, a postać dołączy do swojej gildii i może grać w fabule.
            </ConfirmDialog>
          )}
          <RejectCardDialog onReject={reject} />
        </div>
      ) : (
        <p className="text-sm">
          To karta z Twojego konta. Sprawdzi ją inny Moderator albo Administrator.
        </p>
      )}
    </PanelSection>
  );
}
