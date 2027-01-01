import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Suspense } from 'react';

import type { CardReview } from '@mageguildwars/contracts';

import { useApproveCard, useApproveStory, useRejectCard } from '../../api';
import { CardModeration } from './CardModeration';

const push = jest.fn();
let review: CardReview | null;

jest.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
jest.mock('../../api', () => ({
  useApproveCard: jest.fn(),
  useApproveStory: jest.fn(),
  useRejectCard: jest.fn(),
}));
// The aliases are resolved by the compiler, which leaves this argument as it is
jest.mock('../../../common/api', () => ({
  ...jest.requireActual<object>('../../../common/api'),
  useCharacterCard: () => ({ data: { review } }),
}));

const SUBMITTED_AT = '2027-01-01T12:00:00.000Z';
const PARAMS = Promise.resolve({ characterId: 'natsu' });

const approve = jest.fn<Promise<void>, [unknown]>();
const approveStory = jest.fn<Promise<void>, [unknown]>();
const reject = jest.fn<Promise<void>, [unknown]>();

const renderPanel = () =>
  act(async () => {
    render(
      <Suspense>
        <CardModeration params={PARAMS} />
      </Suspense>,
    );
    await PARAMS;
  });

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('CardModeration', () => {
  beforeEach(() => {
    push.mockReset();
    approve.mockReset().mockResolvedValue();
    approveStory.mockReset().mockResolvedValue();
    reject.mockReset().mockResolvedValue();
    review = { canDecide: true, stage: 'final', submittedAt: SUBMITTED_AT };
    jest
      .mocked(useApproveCard)
      .mockReturnValue({ mutateAsync: approve } as unknown as ReturnType<typeof useApproveCard>);
    jest.mocked(useApproveStory).mockReturnValue({
      mutateAsync: approveStory,
    } as unknown as ReturnType<typeof useApproveStory>);
    jest
      .mocked(useRejectCard)
      .mockReturnValue({ mutateAsync: reject } as unknown as ReturnType<typeof useRejectCard>);
  });

  it('approves the submission that was read', async () => {
    await renderPanel();
    click('Zatwierdź kartę…');
    click('Zatwierdź');

    await waitFor(() => expect(push).toHaveBeenCalledWith('/moderation/cards'));
    expect(approve).toHaveBeenCalledWith({ submittedAt: SUBMITTED_AT });
    expect(approveStory).not.toHaveBeenCalled();
  });

  it('the approval of a story needs starting PD', async () => {
    review = { canDecide: true, stage: 'story', submittedAt: SUBMITTED_AT };
    await renderPanel();
    click('Zatwierdź historię…');
    click('Zatwierdź');
    expect(await screen.findByText(/liczbę całkowitą/)).toBeInTheDocument();
    expect(approveStory).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('PD na start'), { target: { value: '40' } });
    click('Zatwierdź');

    await waitFor(() =>
      expect(approveStory).toHaveBeenCalledWith({ startingPd: 40, submittedAt: SUBMITTED_AT }),
    );
    expect(approve).not.toHaveBeenCalled();
  });

  it('a rejection needs a reason', async () => {
    await renderPanel();
    click('Odrzuć…');
    click('Odrzuć');
    expect(await screen.findByText('Podaj powód.')).toBeInTheDocument();
    expect(reject).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Powód'), { target: { value: 'Za krótka' } });
    click('Odrzuć');

    await waitFor(() =>
      expect(reject).toHaveBeenCalledWith({ reason: 'Za krótka', submittedAt: SUBMITTED_AT }),
    );
  });

  it('explains why a card from the own account cannot be decided on', async () => {
    review = { canDecide: false, stage: 'story', submittedAt: SUBMITTED_AT };
    await renderPanel();

    expect(screen.getByText(/z Twojego konta/)).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows nothing when there is no decision to make', async () => {
    review = null;
    await renderPanel();

    expect(screen.queryByText(/Decyzja/)).toBeNull();
  });
});
