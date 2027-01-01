'use client';

import { getErrorMessage } from 'common/api';
import { Button, FormAlert, PanelSection } from 'common/components';

import { useSubmitCard } from '../../api';

type CardNextStepProps = { characterId: string };

/** Between the two approvals: the story is accepted, the whole card is not sent yet */
export function CardNextStep({ characterId }: CardNextStepProps) {
  const submitCard = useSubmitCard(characterId);

  return (
    <PanelSection title="Następny krok">
      <p className="text-sm text-muted-foreground">
        Historia jest zatwierdzona. Wyślij teraz całą kartę do końcowego zatwierdzenia. Dopiero po
        nim postać dołączy do gildii i wejdzie do fabuły.
      </p>
      <p className="text-sm text-muted-foreground">
        Statystyk i magii nie można jeszcze kupować. Przyznane PD zostaną na Twojej karcie.
      </p>
      {submitCard.error && <FormAlert>{getErrorMessage(submitCard.error)}</FormAlert>}
      <Button
        className="h-10 self-start"
        disabled={submitCard.isPending}
        onClick={() => submitCard.mutate()}
      >
        Wyślij do końcowego zatwierdzenia
      </Button>
    </PanelSection>
  );
}
