import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import {
  CHARACTER_BASIC_FIELDS,
  CHARACTER_DESCRIPTION_FIELDS,
  type CharacterSource,
} from '@mageguildwars/contracts';

import { useSaveCharacter } from '../../api';
import { CardForm } from './CardForm';

jest.mock('../../api', () => ({ useSaveCharacter: jest.fn() }));
// The aliases are resolved by the compiler, which leaves this argument as it is
jest.mock('../../../common/api', () => ({
  ...jest.requireActual<object>('../../../common/api'),
  useCharacterNames: () => ({}),
  useCharacterSearch: () => ({}),
  useCurrentUser: () => ({ data: null }),
  useGuilds: () => ({ data: [{ id: 'guild', name: 'Fairy Tail' }] }),
}));

const save = jest.fn<Promise<void>, [unknown]>();

const DRAFT: CharacterSource = {
  appearance: null,
  avatar: null,
  backstory: null,
  birthDate: null,
  editableFields: [...CHARACTER_BASIC_FIELDS, ...CHARACTER_DESCRIPTION_FIELDS],
  firstName: 'Natsu',
  guildId: null,
  guildTitle: null,
  id: 'natsu',
  lastName: null,
  origin: null,
  personality: null,
  role: 'player',
  signature: null,
  status: 'draft',
  trivia: null,
};

const renderForm = (changes: Partial<CharacterSource> = {}) =>
  render(<CardForm character={{ ...DRAFT, ...changes }} />);

const listSteps = () =>
  screen.queryAllByRole('listitem').map(({ textContent }) => textContent?.slice(2));

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const click = (name: RegExp | string) => fireEvent.click(screen.getByRole('button', { name }));

describe('CardForm', () => {
  beforeEach(() => {
    save.mockReset().mockResolvedValue();
    jest
      .mocked(useSaveCharacter)
      .mockReturnValue({ mutateAsync: save } as unknown as ReturnType<typeof useSaveCharacter>);
  });

  it('shows only the steps that can be changed', () => {
    const { unmount } = renderForm();
    expect(listSteps()).toEqual(['Dane podstawowe', 'Avatar i sygnatura', 'Opisy']);
    expect(screen.getByText('1 / 8')).toBeInTheDocument();
    unmount();

    renderForm({ editableFields: CHARACTER_DESCRIPTION_FIELDS, status: 'approved' });
    expect(listSteps()).toEqual(['Avatar i sygnatura', 'Opisy']);
    expect(screen.queryByText('KOMPLETNOŚĆ')).toBeNull();
  });

  it('a staff profile has a single step without the list of steps', () => {
    renderForm({
      editableFields: ['avatar', 'signature'],
      role: 'game_master',
      status: 'approved',
    });

    expect(listSteps()).toEqual([]);
    expect(screen.getByLabelText('Sygnatura')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Dalej' })).toBeNull();
  });

  it('keeps the text of other steps and saves everything at once', async () => {
    renderForm();
    type('Nazwisko', 'Dragneel');
    click('Dalej');
    click('Dalej');
    type('Historia', 'Syn smoka');
    click(/Dane podstawowe/);
    expect(screen.getByLabelText('Nazwisko')).toHaveValue('Dragneel');
    expect(screen.getByText('2 / 8')).toBeInTheDocument();

    click('Zapisz szkic');

    expect(await screen.findByText('Zapisano.')).toBeInTheDocument();
    expect(save).toHaveBeenCalledWith({
      avatarFile: null,
      input: expect.objectContaining({
        backstory: 'Syn smoka',
        firstName: 'Natsu',
        lastName: 'Dragneel',
      }) as unknown,
    });

    type('Nazwisko', 'D');
    expect(screen.queryByText('Zapisano.')).toBeNull();
  });

  it('points at the step with a mistake', async () => {
    renderForm();
    type('Wygląd', '[b]Różowe włosy');
    click('Zapisz szkic');

    await waitFor(() => expect(screen.getByText(/Nie zapisano/)).toHaveTextContent('Opisy'));
    expect(screen.getByRole('button', { name: /Opisy/ })).toHaveTextContent('do poprawy');
    expect(save).not.toHaveBeenCalled();
  });
});
