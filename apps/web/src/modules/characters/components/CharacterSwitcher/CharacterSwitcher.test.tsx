import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import type { CharacterSummary } from '@mageguildwars/contracts';
import { api } from 'common/api';
import { DropdownMenu, DropdownMenuContent } from 'common/components';

import { CharacterSwitcher } from './CharacterSwitcher';

const NATSU: CharacterSummary = {
  firstName: 'Natsu',
  id: 'natsu',
  role: 'player',
  status: 'approved',
};
const GRAY: CharacterSummary = { firstName: 'Gray', id: 'gray', role: 'player', status: 'draft' };

const replace = jest.fn();
let params: { characterId?: string } = {};

jest.mock('next/navigation', () => ({
  useParams: () => params,
  useRouter: () => ({ replace }),
}));
// The aliases are resolved by the compiler, which leaves this argument as it is
jest.mock('../../../common/api', () => ({
  ...jest.requireActual<object>('../../../common/api'),
  useCurrentUser: () => ({ data: { activeCharacter: NATSU } }),
}));

const switchToGray = async () => {
  const put = jest.spyOn(api, 'put').mockResolvedValue(undefined);
  jest.spyOn(api, 'get').mockResolvedValue([NATSU, GRAY]);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DropdownMenu open>
        <DropdownMenuContent>
          <CharacterSwitcher />
        </DropdownMenuContent>
      </DropdownMenu>
    </QueryClientProvider>,
  );
  fireEvent.click(await screen.findByRole('menuitemradio', { name: /Gray/ }));
  await waitFor(() => expect(put).toHaveBeenCalled());
  await waitFor(() =>
    expect(screen.getByRole('menuitemradio', { name: /Gray/ })).not.toHaveAttribute(
      'aria-disabled',
      'true',
    ),
  );
};

describe('CharacterSwitcher', () => {
  beforeEach(() => replace.mockReset());

  it('opens the card of the new character in place of the previous one', async () => {
    params = { characterId: 'natsu' };
    await switchToGray();

    expect(replace).toHaveBeenCalledWith('/characters/gray/edit');
  });

  it.each([{ characterId: 'erza' }, {}])('stays on any other page: %j', async (current) => {
    params = current;
    await switchToGray();

    expect(replace).not.toHaveBeenCalled();
  });
});
