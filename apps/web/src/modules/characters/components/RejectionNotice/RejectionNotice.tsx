import type { CharacterStatus } from '@mageguildwars/contracts';
import { FormAlert } from 'common/components';

type RejectionNoticeProps = { reason: string; status: CharacterStatus };

export function RejectionNotice({ reason, status }: RejectionNoticeProps) {
  const isRejected = status === 'rejected';

  return (
    <FormAlert variant={isRejected ? 'destructive' : 'default'}>
      <span className="font-medium">
        {isRejected ? 'Karta została odrzucona.' : 'Karta była już odrzucona.'} Powód:
      </span>{' '}
      <span className="wrap-anywhere whitespace-pre-wrap">{reason}</span>
    </FormAlert>
  );
}
