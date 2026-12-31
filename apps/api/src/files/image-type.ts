import type { ImageExtension } from '@mageguildwars/contracts';

const JPG_START = Buffer.from([0xff, 0xd8, 0xff]);
const PNG_START = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Recognizes the format by content, because the name and the declared type come from the sender */
export const detectImageType = (content: Buffer): ImageExtension | null => {
  if (content.subarray(0, JPG_START.length).equals(JPG_START)) {
    return 'jpg';
  }

  if (content.subarray(0, PNG_START.length).equals(PNG_START)) {
    return 'png';
  }

  const isWebp =
    content.toString('latin1', 0, 4) === 'RIFF' && content.toString('latin1', 8, 12) === 'WEBP';

  return isWebp ? 'webp' : null;
};
