import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

import type { PermissionKey } from '@mageguildwars/contracts';
import { useCurrentUser, useGuilds } from 'common/api';

import { BbCodeField } from './BbCodeField';

// The alias is resolved by the compiler, which leaves this argument as it is
jest.mock('../../api', () => ({ useCurrentUser: jest.fn(), useGuilds: jest.fn() }));

const GUILD_ID = '0b6f1c52-6a0e-4a53-9d0a-0d8f6c1f2a11';

const mockPermissions = (permissions: PermissionKey[]) => {
  jest
    .mocked(useCurrentUser)
    .mockReturnValue({ data: { permissions } } as ReturnType<typeof useCurrentUser>);
};

type HarnessProps = { hasAuthor?: boolean; initialValue: string };

function Harness({ hasAuthor, initialValue }: HarnessProps) {
  const [value, setValue] = useState(initialValue);

  return (
    <BbCodeField
      hasAuthor={hasAuthor}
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

  it('shows a preview together with the first mistake', () => {
    render(<Harness initialValue="[b]Natsu" />);
    fireEvent.click(screen.getByRole('tab', { name: 'Podgląd' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Wiersz 1: znacznik [b] nie ma zamknięcia');
    expect(screen.getByRole('tabpanel', { name: 'Podgląd' })).toHaveTextContent('Natsu');
  });
});
