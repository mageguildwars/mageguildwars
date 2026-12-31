import { detectImageType } from './image-type';

describe('detectImageType', () => {
  it.each([
    ['jpg', Buffer.from('ffd8ffe000104a464946', 'hex')],
    ['png', Buffer.from('89504e470d0a1a0a0000', 'hex')],
    ['webp', Buffer.from('RIFF\x10\x00\x00\x00WEBPVP8 ', 'latin1')],
  ])('recognizes %s', (type, content) => {
    expect(detectImageType(content)).toBe(type);
  });

  it.each([
    ['a GIF', Buffer.from('GIF89a')],
    ['an SVG', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')],
    ['another RIFF file', Buffer.from('RIFF\x10\x00\x00\x00WAVEfmt ', 'latin1')],
    ['a cut signature', Buffer.from('ffd8', 'hex')],
    ['an empty file', Buffer.alloc(0)],
  ])('rejects %s', (_name, content) => {
    expect(detectImageType(content)).toBeNull();
  });
});
