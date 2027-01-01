import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

import type { CharacterName, PermissionKey } from '@mageguildwars/contracts';
import { useCharacterNames, useCharacterSearch, useCurrentUser, useGuilds } from 'common/api';

import { BbCodeField } from './BbCodeField';

// The alias is resolved by the compiler, which leaves this argument as it is
jest.mock('../../api', () => ({
  useCharacterNames: jest.fn(),
  useCharacterSearch: jest.fn(),
  useCurrentUser: jest.fn(),
  useGuilds: jest.fn(),
}));

const GUILD_ID = '0b6f1c52-6a0e-4a53-9d0a-0d8f6c1f2a11';

const CHARACTERS: CharacterName[] = [
  {
    firstName: 'Ryū',
    id: '1b6f1c52-6a0e-4a53-9d0a-0d8f6c1f2a11',
    isDeleted: false,
    lastName: null,
    role: 'player',
  },
  {
    firstName: 'Mała Ryua',
    id: '2b6f1c52-6a0e-4a53-9d0a-0d8f6c1f2a11',
    isDeleted: false,
    lastName: 'Żuk',
    role: 'player',
  },
];
const [RYU, SELENE] = CHARACTERS.map(({ id }) => id) as [string, string];

const mockPermissions = (permissions: PermissionKey[]) => {
  jest
    .mocked(useCurrentUser)
    .mockReturnValue({ data: { permissions } } as ReturnType<typeof useCurrentUser>);
};

type HarnessProps = { hasAuthor?: boolean; initialValue: string; isOwnText?: boolean };

function Harness({ hasAuthor, initialValue, isOwnText }: HarnessProps) {
  const [value, setValue] = useState(initialValue);

  return (
    <BbCodeField
      hasAuthor={hasAuthor}
      isOwnText={isOwnText}
      label="Opis"
      onChange={({ target }) => setValue(target.value)}
      value={value}
    />
  );
}

const getTextarea = () => screen.getByLabelText<HTMLTextAreaElement>('Opis');

const renderWithSelection = (initialValue: string, start: number, end: number) => {
  render(<Harness initialValue={initialValue} />);
  getTextarea().setSelectionRange(start, end);
};

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

const getSelected = () => {
  const { selectionEnd, selectionStart, value } = getTextarea();

  return value.slice(selectionStart, selectionEnd);
};

describe('BbCodeField', () => {
  beforeEach(() => {
    mockPermissions([]);
    jest.mocked(useGuilds).mockReturnValue({
      data: [{ crest: '', excerpt: '', headquarters: null, id: GUILD_ID, name: 'Fairy Tail' }],
    } as unknown as ReturnType<typeof useGuilds>);
    jest
      .mocked(useCharacterNames)
      .mockImplementation(
        (ids) =>
          ({ data: CHARACTERS.filter(({ id }) => ids.includes(id)) }) as ReturnType<
            typeof useCharacterNames
          >,
      );
    jest
      .mocked(useCharacterSearch)
      .mockImplementation(
        (search) =>
          ({ data: search ? CHARACTERS : undefined, isPlaceholderData: false }) as ReturnType<
            typeof useCharacterSearch
          >,
      );
    // jsdom has no editing commands, so the fallback is tested here
    document.execCommand = () => false;
  });

  it('wraps the selection and keeps it selected', () => {
    renderWithSelection('Ognisty ryk smoka', 8, 11);
    click('Pogrubienie');

    expect(getTextarea()).toHaveValue('Ognisty [b]ryk[/b] smoka');
    expect(getSelected()).toBe('ryk');
  });

  it('puts the cursor inside an empty tag', () => {
    renderWithSelection('ab', 1, 1);
    click('Kursywa');

    expect(getTextarea()).toHaveValue('a[i][/i]b');
    expect(getTextarea().selectionStart).toBe(4);
    expect(getSelected()).toBe('');
  });

  it('turns selected lines into a list', () => {
    renderWithSelection('Natsu\nLucy', 0, 10);
    click('Lista');

    expect(getTextarea()).toHaveValue('[list]\n[*]Natsu\n[*]Lucy\n[/list]');
  });

  it('turns a selected address into a link', () => {
    renderWithSelection('https://a.test', 0, 14);
    click('Link');

    expect(getTextarea()).toHaveValue('[url=https://a.test]https://a.test[/url]');
  });

  it('inserts a color from the palette', () => {
    renderWithSelection('ogień', 0, 5);
    click('Kolor');
    click('czerwony #fb2c36');

    expect(getTextarea()).toHaveValue('[color=#fb2c36]ogień[/color]');
  });

  it('inserts any other color once it is a valid HEX', () => {
    renderWithSelection('ogień', 0, 5);
    click('Kolor');
    const input = screen.getByLabelText('Własny kolor (HEX)');

    fireEvent.change(input, { target: { value: '#12' } });
    expect(screen.getByRole('button', { name: 'Wstaw' })).toBeDisabled();

    fireEvent.change(input, { target: { value: '#123456' } });
    click('Wstaw');

    expect(getTextarea()).toHaveValue('[color=#123456]ogień[/color]');
  });

  it('offers [misja] only to those who may use it', () => {
    render(<Harness initialValue="" />);
    click('Ukryj');

    expect(screen.getByText('Ukryta notatka')).toBeInTheDocument();
    expect(screen.queryByText('Informacje misji')).toBeNull();
  });

  it('offers [misja] to the staff and no [hide] in a text without an author', () => {
    mockPermissions(['content.use.mission']);
    render(<Harness hasAuthor={false} initialValue="" />);
    click('Ukryj');

    expect(screen.getByText('Informacje misji')).toBeInTheDocument();
    expect(screen.queryByText('Ukryta notatka')).toBeNull();
  });

  it('addresses a fragment to a chosen guild and names it in the preview', () => {
    renderWithSelection('Zbiórka', 0, 7);
    click('Ukryj');
    fireEvent.click(screen.getByRole('menuitem', { name: 'Fairy Tail' }));

    expect(getTextarea()).toHaveValue(`[gildia=${GUILD_ID}]Zbiórka[/gildia]`);

    fireEvent.click(screen.getByRole('tab', { name: 'Podgląd' }));
    expect(screen.getByText(/Widzą/)).toHaveTextContent(
      'Widzą: członkowie gildii Fairy Tail, autor, Mistrzowie Gry',
    );
  });

  it('does not offer [misja] in a text of somebody else', () => {
    mockPermissions(['content.use.mission']);
    render(<Harness initialValue="" isOwnText={false} />);
    click('Ukryj');

    expect(screen.queryByText('Informacje misji')).toBeNull();
  });

  describe('choosing characters in [dla]', () => {
    /** Types at the cursor, like a keyboard would */
    const type = (text: string) => {
      const textarea = getTextarea();
      const { selectionStart, value } = textarea;
      const cursor = selectionStart + text.length;

      fireEvent.change(textarea, {
        target: {
          selectionEnd: cursor,
          selectionStart: cursor,
          value: value.slice(0, selectionStart) + text + value.slice(selectionStart),
        },
      });
    };

    const startTag = () => {
      renderWithSelection('Sekret', 0, 6);
      click('Ukryj');
      fireEvent.click(screen.getByRole('menuitem', { name: /Dla wybranych postaci/ }));
    };

    const press = (key: string) => fireEvent.keyDown(getTextarea(), { key });

    const listOptions = () => screen.queryAllByRole('option').map(({ textContent }) => textContent);

    it('puts an id in place of the typed name', () => {
      startTag();
      expect(getTextarea()).toHaveValue('[dla=@]Sekret[/dla]');

      type('ryu');
      expect(useCharacterSearch).toHaveBeenLastCalledWith('ryu');
      press('Enter');

      expect(getTextarea()).toHaveValue(`[dla=${RYU}]Sekret[/dla]`);
      expect(screen.getByText('Widzą: Ryū')).toBeInTheDocument();
      expect(listOptions()).toEqual([]);
    });

    it('adds several characters, without offering the same one twice', () => {
      startTag();
      type('ryu');
      press('Enter');
      type('@mała ryu');

      expect(useCharacterSearch).toHaveBeenLastCalledWith('mała ryu');
      expect(listOptions()).toEqual(['Mała Ryua ŻukGracz']);
      fireEvent.click(screen.getByRole('option'));

      expect(getTextarea()).toHaveValue(`[dla=${RYU},${SELENE}]Sekret[/dla]`);
      expect(screen.getByText('Widzą: Ryū, Mała Ryua Żuk')).toBeInTheDocument();
    });

    it('moves through the list with arrows and closes it with Escape', () => {
      startTag();
      type('ryu');
      press('ArrowDown');
      expect(screen.getAllByRole('option')[1]).toHaveAttribute('aria-selected', 'true');

      press('Escape');
      expect(listOptions()).toEqual([]);

      type('a');
      press('ArrowUp');
      press('Enter');
      expect(getTextarea()).toHaveValue(`[dla=${SELENE}]Sekret[/dla]`);
    });
  });

  it('shows a preview together with the first mistake', () => {
    render(<Harness initialValue="[b]Natsu" />);
    fireEvent.click(screen.getByRole('tab', { name: 'Podgląd' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Wiersz 1: znacznik [b] nie ma zamknięcia');
    expect(screen.getByRole('tabpanel', { name: 'Podgląd' })).toHaveTextContent('Natsu');
  });
});
