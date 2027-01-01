import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { HttpStatus, Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { FILES_PATH, getUploadedFileName, IMAGE_TYPE_MESSAGE } from '@mageguildwars/contracts';

import { ApiException } from '../common/api.exception';
import type { Env } from '../config/env.schema';
import { detectImageType } from './image-type';
import type { UploadedImage } from './image-upload';
import { getUploadsDir } from './uploads-dir';

@Injectable()
export class FilesService implements OnModuleInit {
  private readonly directory: string;
  private readonly logger = new Logger(FilesService.name);

  constructor(config: ConfigService<Env, true>) {
    this.directory = getUploadsDir(config);
  }

  async onModuleInit() {
    await mkdir(this.directory, { recursive: true });
  }

  /** Returns the address to store; `field` is the form field that shows the error */
  private async saveImage({ buffer }: UploadedImage, field: string): Promise<string> {
    const extension = detectImageType(buffer);

    if (!extension) {
      throw new ApiException(HttpStatus.BAD_REQUEST, 'VALIDATION_FAILED', IMAGE_TYPE_MESSAGE, {
        [field]: IMAGE_TYPE_MESSAGE,
      });
    }

    const name = `${randomUUID()}.${extension}`;
    await writeFile(join(this.directory, name), buffer, { flag: 'wx' });

    return `${FILES_PATH}${name}`;
  }

  /** Saves the file first and takes it back when `save`, which gets its address, fails */
  async withSavedImage<T>(
    file: undefined | UploadedImage,
    field: string,
    save: (uploaded: string | undefined) => Promise<T>,
  ): Promise<T> {
    const uploaded = file && (await this.saveImage(file, field));

    try {
      return await save(uploaded);
    } catch (error) {
      if (uploaded) {
        await this.removeImage(uploaded);
      }

      throw error;
    }
  }

  /** External links are left alone; a file that cannot be deleted must not undo a finished change */
  async removeImage(address: string) {
    const name = getUploadedFileName(address);

    if (!name) {
      return;
    }

    try {
      await rm(join(this.directory, name), { force: true });
    } catch (error) {
      this.logger.error(error);
    }
  }
}
