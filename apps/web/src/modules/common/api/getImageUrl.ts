import { getUploadedFileName } from '@mageguildwars/contracts';

import { getApiUrl } from './config';

/** An uploaded image is stored as a path on the API; any other address is an external link */
export const getImageUrl = (address: string): string =>
  getUploadedFileName(address) ? `${getApiUrl()}${address}` : address;
