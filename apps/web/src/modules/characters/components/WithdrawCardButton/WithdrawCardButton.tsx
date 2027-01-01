'use client';

import type { CharacterStatus } from '@mageguildwars/contracts';
import { getErrorMessage } from 'common/api';
import { Button, FormAlert } from 'common/components';

import { useWithdrawCard } from '../../api';

type WithdrawCardButtonProps = { characterId: string; status: CharacterStatus };

export function WithdrawCardButton({ characterId, status }: WithdrawCardButtonProps) {
  const withdrawCard = useWithdrawCard(characterId);
  const isFinal = status === 'final_pending';

  return (
    <>
      <p className="text-sm text-muted-foreground">
        {isFinal
          ? 'Karta czeka na końcowe zatwierdzenie. Żeby coś zmienić, wycofaj ją, a potem wyślij ponownie.'
          : 'Historia czeka na zatwierdzenie. Żeby coś zmienić, wycofaj kartę do szkicu, a potem wyślij ponownie.'}
      </p>
      {withdrawCard.error && <FormAlert>{getErrorMessage(withdrawCard.error)}</FormAlert>}
      <Button
        className="h-10 self-start"
        disabled={withdrawCard.isPending}
        onClick={() => withdrawCard.mutate()}
        variant="outline"
      >
        {isFinal ? 'Wycofaj kartę' : 'Wycofaj do szkicu'}
      </Button>
    </>
  );
}
