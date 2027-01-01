import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import {
  CHARACTER_BASIC_FIELDS,
  CHARACTER_DESCRIPTION_FIELDS,
  type CharacterSource,
} from '@mageguildwars/contracts';

import { useSaveCharacter, useSubmitCard } from '../../api';
import { CardForm } from './CardForm';

const push = jest.fn();

jest.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
jest.mock('../../api', () => ({ useSaveCharacter: jest.fn(), useSubmitCard: jest.fn() }));
// The aliases are resolved by the compiler, which leaves this argument as it is
jest.mock('../../../common/api', () => ({
  ...jest.requireActual<object>('../../../common/api'),
  useCharacterNames: () => ({}),
  useCharacterSearch: () => ({}),
  useCurrentUser: () => ({ data: { activeCharacter: { id: 'natsu' }, permissions: [] } }),
  useGuilds: () => ({ data: [{ id: 'guild', name: 'Fairy Tail' }] }),
}));

const save = jest.fn<Promise<void>, [unknown]>();
const submitCard = jest.fn<Promise<void>, []>();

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
  rejectionReason: null,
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
    push.mockReset();
    submitCard.mockReset().mockResolvedValue();
    jest
      .mocked(useSubmitCard)
      .mockReturnValue({ mutateAsync: submitCard } as unknown as ReturnType<typeof useSubmitCard>);
  });

  it('shows only the steps that can be changed', () => {
    const { unmount } = renderForm();
    expect(listSteps()).toEqual([
      'Dane podstawowe',
      'Avatar i sygnatura',
      'Opisy',
      'Sprawdź i wyślij',
    ]);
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

  describe('sending', () => {
    const COMPLETE: Partial<CharacterSource> = {
      appearance: 'Różowe włosy',
      avatar: 'https://a.test/avatar.png',
      backstory: 'Syn smoka',
      birthDate: 'X767',
      guildId: '00000000-0000-4000-8000-000000000000',
      origin: 'Magnolia',
      personality: 'Zapalczywy',
    };

    it('an incomplete card cannot be sent', () => {
      renderForm({ ...COMPLETE, origin: null });
      click(/Sprawdź i wyślij/);

      expect(screen.getByRole('button', { name: 'Zapisz i wyślij' })).toBeDisabled();
      expect(screen.getByText('(brak)').closest('li')).toHaveTextContent('pochodzenie');
    });

    it('saves the changes before the card is sent', async () => {
      renderForm({ ...COMPLETE, rejectionReason: 'Za krótka', status: 'rejected' });
      expect(screen.getByRole('alert')).toHaveTextContent('Za krótka');
      type('Nazwisko', 'Dragneel');
      click(/Sprawdź i wyślij/);
      click('Zapisz i wyślij');

      await waitFor(() => expect(push).toHaveBeenCalledWith('/characters/natsu'));
      expect(save).toHaveBeenCalledTimes(1);
      expect(save.mock.invocationCallOrder[0]).toBeLessThan(
        submitCard.mock.invocationCallOrder[0]!,
      );
    });

    it('saving alone, or with a mistake, sends nothing', async () => {
      renderForm(COMPLETE);
      click(/Sprawdź i wyślij/);
      click('Zapisz szkic');
      expect(await screen.findByText('Zapisano.')).toBeInTheDocument();

      type('Wygląd', '[b]Różowe włosy');
      click('Zapisz i wyślij');
      await waitFor(() => expect(screen.getByText(/Nie zapisano/)).toBeInTheDocument());

      expect(save).toHaveBeenCalledTimes(1);
      expect(submitCard).not.toHaveBeenCalled();
    });

    it('a card of somebody else has no step for sending', () => {
      renderForm({ ...COMPLETE, id: 'gray', status: 'rejected' });

      expect(listSteps()).not.toContain('Sprawdź i wyślij');
    });
  });
});
