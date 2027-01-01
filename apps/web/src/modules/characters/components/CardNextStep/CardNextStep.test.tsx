import { fireEvent, render, screen } from '@testing-library/react';

import { ApiError } from 'common/api';

import { useSubmitCard } from '../../api';
import { CardNextStep } from './CardNextStep';

jest.mock('../../api', () => ({ useSubmitCard: jest.fn() }));

const submit = jest.fn();

const renderStep = (state: { error: Error | null; isPending: boolean }) => {
  jest
    .mocked(useSubmitCard)
    .mockReturnValue({ ...state, mutate: submit } as unknown as ReturnType<typeof useSubmitCard>);
  render(<CardNextStep characterId="natsu" />);
};

const getButton = () => screen.getByRole('button', { name: 'Wyślij do końcowego zatwierdzenia' });

describe('CardNextStep', () => {
  beforeEach(() => submit.mockReset());

  it('sends the card', () => {
    renderStep({ error: null, isPending: false });
    fireEvent.click(getButton());

    expect(submit).toHaveBeenCalledTimes(1);
  });

  it('shows why the card was not sent', () => {
    const body = { code: 'CARD_CHANGED', message: 'Ta karta została już wysłana.' };
    renderStep({ error: new ApiError(409, 'Conflict', body), isPending: false });

    expect(screen.getByText(body.message)).toBeInTheDocument();
  });

  it('cannot be sent twice at once', () => {
    renderStep({ error: null, isPending: true });

    expect(getButton()).toBeDisabled();
  });
});
