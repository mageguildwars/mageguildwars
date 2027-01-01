import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { useSaveTitle } from '../../api';
import { TitleForm } from './TitleForm';

const push = jest.fn();

jest.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
jest.mock('../../api', () => ({ useSaveTitle: jest.fn() }));

const save = jest.fn<Promise<string>, [unknown]>();

describe('TitleForm', () => {
  beforeEach(() => {
    push.mockReset();
    save.mockReset().mockResolvedValue('flame');
    jest
      .mocked(useSaveTitle)
      .mockReturnValue({ mutateAsync: save } as unknown as ReturnType<typeof useSaveTitle>);
  });

  it('opens the new title and leaves an empty form for the next one', async () => {
    render(<TitleForm />);
    fireEvent.change(screen.getByLabelText('Nazwa'), { target: { value: 'Płomień' } });
    fireEvent.change(screen.getByLabelText('Opis'), { target: { value: 'Za obronę portu.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Utwórz tytuł' }));

    await waitFor(() => expect(push).toHaveBeenCalledWith('/moderation/titles/flame'));
    expect(save).toHaveBeenCalledWith({ description: 'Za obronę portu.', name: 'Płomień' });
    expect(screen.getByLabelText('Nazwa')).toHaveValue('');
    expect(screen.getByLabelText('Opis')).toHaveValue('');
  });
});
