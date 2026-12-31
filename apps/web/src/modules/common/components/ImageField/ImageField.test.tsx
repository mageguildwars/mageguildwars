import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

import { IMAGE_MAX_BYTES } from '@mageguildwars/contracts';

import { ImageField } from './ImageField';

const handleFileChange = jest.fn();

type HarnessProps = { currentImage?: string };

function Harness({ currentImage }: HarnessProps) {
  const [value, setValue] = useState('');

  return (
    <ImageField
      currentImage={currentImage}
      label="Herb"
      name="crest"
      onChange={({ target }) => setValue(target.value)}
      onFileChange={handleFileChange}
      value={value}
    />
  );
}

const createFile = (type: string, size = 10) => new File([new Uint8Array(size)], 'crest', { type });

const chooseFile = (file: File) => {
  fireEvent.click(screen.getByRole('tab', { name: 'Plik' }));
  fireEvent.change(screen.getByLabelText('Herb'), { target: { files: [file] } });
};

const getPreview = () => screen.queryByAltText('Podgląd obrazka');

describe('ImageField', () => {
  beforeEach(() => {
    handleFileChange.mockClear();
    process.env.NEXT_PUBLIC_API_URL = 'http://api.test';
    // jsdom does not implement object URLs
    URL.createObjectURL = () => 'blob:preview';
    URL.revokeObjectURL = jest.fn();
  });

  it('previews a link only once it is a full address', () => {
    render(<Harness />);
    const input = screen.getByLabelText('Herb');

    fireEvent.change(input, { target: { value: 'example' } });
    expect(getPreview()).toBeNull();

    fireEvent.change(input, { target: { value: 'https://example.test/a.png' } });
    expect(getPreview()).toHaveAttribute('src', 'https://example.test/a.png');
  });

  it('passes on a chosen file and drops it when switching back to a link', () => {
    render(<Harness />);
    const file = createFile('image/png', IMAGE_MAX_BYTES);
    chooseFile(file);

    expect(handleFileChange).toHaveBeenLastCalledWith(file);
    expect(getPreview()).toHaveAttribute('src', 'blob:preview');

    fireEvent.click(screen.getByRole('tab', { name: 'Link' }));
    expect(handleFileChange).toHaveBeenLastCalledWith(null);
    expect(getPreview()).toBeNull();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview');
  });

  it.each([
    ['another format', createFile('image/gif'), 'Wybierz plik JPG, PNG lub WebP.'],
    ['a file over the limit', createFile('image/png', IMAGE_MAX_BYTES + 1), '200 KB'],
  ])('refuses %s', (_name, file, message) => {
    render(<Harness />);
    chooseFile(file);

    expect(handleFileChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole('alert')).toHaveTextContent(message);
    expect(getPreview()).toBeNull();
  });

  it('shows the uploaded image that is already saved', () => {
    const path = '/files/0b9f3c1e-6f0a-4c59-9a55-0d7f4e5f1a2b.png';
    render(<Harness currentImage={path} />);

    expect(getPreview()).toHaveAttribute('src', `http://api.test${path}`);
  });
});
