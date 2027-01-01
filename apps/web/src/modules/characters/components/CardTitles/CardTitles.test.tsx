import { fireEvent, render, screen } from '@testing-library/react';

import { CardTitles } from './CardTitles';

describe('CardTitles', () => {
  it('shows the description after the title is pressed', async () => {
    render(
      <CardTitles
        titles={[{ description: 'Zdany egzamin.', id: 's-class', name: 'Mag S-Klasy' }]}
      />,
    );
    expect(screen.queryByText('Zdany egzamin.')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Mag S-Klasy' }));

    expect(await screen.findByText('Zdany egzamin.')).toBeInTheDocument();
  });
});
