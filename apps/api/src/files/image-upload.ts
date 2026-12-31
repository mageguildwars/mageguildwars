import { UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

import { IMAGE_MAX_BYTES } from '@mageguildwars/contracts';

/** The part of a multer file that we use; without a `storage` option the file is kept in memory */
export type UploadedImage = { buffer: Buffer };

/** Accepts a multipart form with at most one image in the given field */
export const ImageUpload = (field: string) =>
  UseInterceptors(FileInterceptor(field, { limits: { files: 1, fileSize: IMAGE_MAX_BYTES } }));
