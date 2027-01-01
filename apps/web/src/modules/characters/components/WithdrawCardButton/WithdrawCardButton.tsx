'use client';

import { getErrorMessage } from 'common/api';
import { Button, FormAlert } from 'common/components';

import { useWithdrawCard } from '../../api';

type WithdrawCardButtonProps = { characterId: string };

export function WithdrawCardButton({ characterId }: WithdrawCardButtonProps) {
  const withdrawCard = useWithdrawCard(characterId);

  return (
    <>
      <p className="text-sm text-muted-foreground">
        Karta czeka na zatwierdzenie. Żeby coś zmienić, wycofaj ją do szkicu, a potem wyślij
        ponownie.
      </p>
      {withdrawCard.error && <FormAlert>{getErrorMessage(withdrawCard.error)}</FormAlert>}
      <Button
        className="h-10 self-start"
        disabled={withdrawCard.isPending}
        onClick={() => withdrawCard.mutate()}
        variant="outline"
      >
        Wycofaj do szkicu
      </Button>
    </>
  );
}
