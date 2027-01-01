import { fireEvent, render, screen } from '@testing-library/react';

import type { CharacterName, RoleKey } from '@mageguildwars/contracts';

import { useGiveTitle, useTakeTitle } from '../../api';
import { TitleHolders } from './TitleHolders';

const createName = (firstName: string, role: RoleKey = 'player'): CharacterName => ({
  firstName,
  id: firstName.toLowerCase(),
  isDeleted: false,
  lastName: null,
  role,
});

const FOUND = [createName('Natsu'), createName('Nashi'), createName('Nadzór', 'moderator')];

jest.mock('../../api', () => ({ useGiveTitle: jest.fn(), useTakeTitle: jest.fn() }));
// The aliases are resolved by the compiler, which leaves this argument as it is
jest.mock('../../../common/api', () => ({
  ...jest.requireActual<object>('../../../common/api'),
  // Keeps the last answer, also for an empty text
  useCharacterSearch: () => ({ data: FOUND }),
}));

const give = jest.fn();
const take = jest.fn();

const search = (value: string) =>
  fireEvent.change(screen.getByLabelText('Nadaj postaci'), { target: { value } });

describe('TitleHolders', () => {
  beforeEach(() => {
    give.mockReset();
    take.mockReset();
    jest.mocked(useGiveTitle).mockReturnValue({
      mutate: give,
      reset: jest.fn(),
    } as unknown as ReturnType<typeof useGiveTitle>);
    jest.mocked(useTakeTitle).mockReturnValue({
      mutate: take,
      reset: jest.fn(),
    } as unknown as ReturnType<typeof useTakeTitle>);
    render(
      <TitleHolders holders={[{ firstName: 'Natsu', id: 'natsu', lastName: null }]} titleId="t" />,
    );
  });

  it('offers only players that do not have the title yet', () => {
    search('na');

    const offers = screen.getAllByRole('button', { name: /^Nadaj tytuł/ });
    expect(offers.map((offer) => offer.getAttribute('aria-label'))).toEqual(['Nadaj tytuł: Nashi']);

    fireEvent.click(offers[0]!);
    expect(give).toHaveBeenCalledWith('nashi', expect.anything());
  });

  it('offers nobody until a name is typed', () => {
    search('  ');

    expect(screen.queryByRole('button', { name: /^Nadaj tytuł/ })).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('takes the title away', () => {
    fireEvent.click(screen.getByRole('button', { name: 'Odbierz tytuł: Natsu' }));

    expect(take).toHaveBeenCalledWith('natsu');
  });
});
