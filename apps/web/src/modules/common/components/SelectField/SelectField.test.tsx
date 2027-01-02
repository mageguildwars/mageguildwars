import { fireEvent, render, screen } from '@testing-library/react';

import { SelectField } from './SelectField';

const OPTIONS = [
  { label: 'Fairy Tail', value: 'fairy' },
  { label: 'Blue Pegasus', value: 'blue' },
];

const renderField = (props: { disabled?: boolean; error?: string; value: string }) => {
  const onChange = jest.fn();
  render(
    <SelectField
      error={undefined}
      label="Gildia"
      name="guildId"
      onChange={onChange}
      options={OPTIONS}
      placeholder="Wybierz gildię"
      {...props}
    />,
  );

  return { field: screen.getByRole('combobox', { name: 'Gildia' }), onChange };
};

describe('SelectField', () => {
  it('passes the value of the chosen option', async () => {
    const { field, onChange } = renderField({ value: 'fairy' });
    expect(field).toHaveTextContent('Fairy Tail');

    fireEvent.click(field);
    const option = await screen.findByRole('option', { name: 'Blue Pegasus' });
    // A mouse click counts only when it also started on the option
    fireEvent.pointerDown(option);
    fireEvent.click(option);

    expect(onChange).toHaveBeenCalledWith({ target: { value: 'blue' } });
  });

  it('shows the placeholder instead of a value without an option', () => {
    expect(renderField({ value: 'unknown' }).field).toHaveTextContent('Wybierz gildię');
  });

  it('shows the value also when it cannot be changed', () => {
    const { field } = renderField({ disabled: true, value: 'fairy' });

    expect(field).toBeDisabled();
    expect(field).toHaveTextContent('Fairy Tail');
  });

  it('is described by its error', () => {
    const { field } = renderField({ error: 'Wybierz gildię z listy.', value: '' });

    expect(field).toBeInvalid();
    expect(field).toHaveAccessibleDescription('Wybierz gildię z listy.');
  });
});
