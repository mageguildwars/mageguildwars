import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { useGuilds } from 'common/api';

import { useCreateCharacter } from '../../api';
import { CreateCharacterForm } from './CreateCharacterForm';

const GUILD = { id: '00000000-0000-4000-8000-000000000000', name: 'Fairy Tail' };

jest.mock('next/navigation', () => ({ useRouter: () => ({ replace: jest.fn() }) }));
jest.mock('../../api', () => ({ useCreateCharacter: jest.fn() }));
// The aliases are resolved by the compiler, which leaves this argument as it is
jest.mock('../../../common/api', () => ({
  ...jest.requireActual<object>('../../../common/api'),
  useCurrentUser: () => ({ data: { activeCharacter: null } }),
  useGuilds: jest.fn(),
}));

const create = jest.fn<Promise<void>, [unknown]>();

const renderForm = (guilds: (typeof GUILD)[]) => {
  jest
    .mocked(useGuilds)
    .mockReturnValue({ data: guilds } as unknown as ReturnType<typeof useGuilds>);
  render(<CreateCharacterForm />);
};

describe('CreateCharacterForm', () => {
  beforeEach(() => {
    create.mockReset().mockResolvedValue();
    jest
      .mocked(useCreateCharacter)
      .mockReturnValue({ mutateAsync: create } as unknown as ReturnType<typeof useCreateCharacter>);
  });

  it('asks for a guild before the character is created', async () => {
    renderForm([GUILD]);
    fireEvent.change(screen.getByLabelText('Imię'), { target: { value: 'Natsu' } });
    fireEvent.click(screen.getByRole('button', { name: 'Utwórz postać' }));

    expect(await screen.findByText('Wybierz gildię z listy.')).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();

    fireEvent.click(screen.getByLabelText('Gildia'));
    fireEvent.click(await screen.findByRole('option', { name: 'Fairy Tail' }));
    fireEvent.click(screen.getByRole('button', { name: 'Utwórz postać' }));

    await waitFor(() =>
      expect(create).toHaveBeenCalledWith({
        firstName: 'Natsu',
        guildId: GUILD.id,
        lastName: null,
      }),
    );
  });

  it('explains why no guild can be chosen', () => {
    renderForm([]);

    expect(screen.getByRole('status')).toHaveTextContent('nie ma jeszcze żadnej gildii');
  });
});
