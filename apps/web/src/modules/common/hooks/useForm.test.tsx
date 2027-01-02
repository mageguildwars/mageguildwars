import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { createCharacterSchema } from '@mageguildwars/contracts';
import { ApiError } from 'common/api';

import { useForm } from './useForm';

const schema = createCharacterSchema.pick({ firstName: true });

type HarnessProps = { onSubmit: (input: { firstName: string }) => Promise<unknown> };

function Harness({ onSubmit }: HarnessProps) {
  const { formError, getFieldProps, handleSubmit, isSubmitting, reset } = useForm({
    initialValues: { firstName: '' },
    onSubmit,
    schema,
  });
  const { error, ...input } = getFieldProps('firstName');

  return (
    <form onSubmit={handleSubmit}>
      <input aria-label="name" {...input} />
      <p data-testid="field-error">{error}</p>
      <p data-testid="form-error">{formError}</p>
      <button disabled={isSubmitting}>save</button>
      <button onClick={reset} type="button">
        reset
      </button>
    </form>
  );
}

const submit = (firstName: string) => {
  fireEvent.change(screen.getByLabelText('name'), { target: { value: firstName } });
  fireEvent.click(screen.getByRole('button', { name: 'save' }));
};

describe('useForm', () => {
  const onSubmit = jest.fn<Promise<unknown>, [{ firstName: string }]>();

  beforeEach(() => {
    onSubmit.mockReset();
    render(<Harness onSubmit={onSubmit} />);
  });

  it('submits values transformed by the schema', async () => {
    onSubmit.mockResolvedValue(undefined);
    submit('  Natsu ');

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ firstName: 'Natsu' }));
  });

  it('shows a validation error without calling the API', async () => {
    submit('N');

    await waitFor(() =>
      expect(screen.getByTestId('field-error')).toHaveTextContent('co najmniej 2 znaki'),
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('puts an API error next to its field', async () => {
    const body = { code: 'NAME_TAKEN', fields: { firstName: 'Zajęte.' }, message: 'Zajęte.' };
    onSubmit.mockRejectedValue(new ApiError(409, 'failed', body));
    submit('Natsu');

    await waitFor(() => expect(screen.getByTestId('field-error')).toHaveTextContent('Zajęte.'));
    expect(screen.getByTestId('form-error')).toBeEmptyDOMElement();
  });

  it('shows an API error that belongs to no visible field above the form', async () => {
    const body = { code: 'INVALID_LINK', fields: { token: 'x' }, message: 'Link wygasł.' };
    onSubmit.mockRejectedValue(new ApiError(400, 'failed', body));
    submit('Natsu');

    await waitFor(() => expect(screen.getByTestId('form-error')).toHaveTextContent('Link wygasł.'));
  });

  it('explains a connection failure and allows another attempt', async () => {
    onSubmit.mockRejectedValue(new TypeError('Failed to fetch'));
    submit('Natsu');

    await waitFor(() =>
      expect(screen.getByTestId('form-error')).toHaveTextContent('połączyć z serwerem'),
    );
    expect(screen.getByRole('button', { name: 'save' })).toBeEnabled();
  });

  it('reset clears values and errors', async () => {
    submit('N');
    await waitFor(() => expect(screen.getByTestId('field-error')).not.toBeEmptyDOMElement());

    fireEvent.click(screen.getByRole('button', { name: 'reset' }));

    expect(screen.getByLabelText('name')).toHaveValue('');
    expect(screen.getByTestId('field-error')).toBeEmptyDOMElement();
  });
});
