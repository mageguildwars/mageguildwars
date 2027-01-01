'use client';

import { type ChangeEvent, useEffect, useState } from 'react';

import {
  IMAGE_MAX_BYTES,
  IMAGE_TOO_LARGE_MESSAGE,
  IMAGE_TYPE_MESSAGE,
  IMAGE_TYPES,
  parseHttpUrl,
} from '@mageguildwars/contracts';
import { cn } from 'common/utils';

import { FormField, type FormFieldProps } from '../FormField';
import { Input, Tabs, TabsContent, TabsList, TabsTrigger } from '../ui';
import { UserImage } from '../UserImage';

type ImageFieldProps = Omit<FormFieldProps, 'hint'> & {
  /** Image saved before; stays when the field is left empty */
  currentImage?: string;
  /** Name of the field with the link */
  name: string;
  /** The link */
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** `null` when the link should be used instead */
  onFileChange: (file: File | null) => void;
  /** Shape of the preview, when the image is going to be cropped */
  previewClassName?: string;
  value: string;
};

const ACCEPTED_TYPES: string[] = Object.values(IMAGE_TYPES);

const getFileError = ({ size, type }: File): string | undefined => {
  if (!ACCEPTED_TYPES.includes(type)) {
    return IMAGE_TYPE_MESSAGE;
  }

  return size > IMAGE_MAX_BYTES ? IMAGE_TOO_LARGE_MESSAGE : undefined;
};

export function ImageField({
  currentImage,
  error,
  label,
  labelAction,
  name,
  onChange,
  onFileChange,
  previewClassName,
  value,
}: ImageFieldProps) {
  const [mode, setMode] = useState<'file' | 'link'>('link');
  const [filePreview, setFilePreview] = useState<string>();
  const [fileError, setFileError] = useState<string>();

  const link = mode === 'link' ? parseHttpUrl(value.trim()) : null;
  const preview = filePreview ?? link ?? currentImage;
  const keepHint = currentImage ? ' Puste pole zostawia obecny obrazek.' : '';
  const hint =
    mode === 'link'
      ? `Adres obrazka w internecie.${keepHint}`
      : `JPG, PNG lub WebP, najwyżej ${IMAGE_MAX_BYTES / 1024} KB.${keepHint}`;

  const selectFile = (file: File | undefined) => {
    const problem = file && getFileError(file);
    const accepted = file && !problem ? file : null;

    setFileError(problem);
    setFilePreview(accepted ? URL.createObjectURL(accepted) : undefined);
    onFileChange(accepted);
  };

  // The file input unmounts with its tab, so a file chosen there must not be sent unseen
  const changeMode = (next: 'file' | 'link') => {
    setMode(next);
    selectFile(undefined);
  };

  useEffect(
    () => () => {
      if (filePreview) {
        URL.revokeObjectURL(filePreview);
      }
    },
    [filePreview],
  );

  return (
    <FormField
      error={fileError ?? error}
      hint={hint}
      label={label}
      labelAction={labelAction}
      renderControl={(control) => (
        <div className="flex items-start gap-4">
          {preview && (
            <UserImage
              address={preview}
              alt="Podgląd obrazka"
              className={cn(
                'size-24 shrink-0 rounded-lg border bg-muted object-contain',
                previewClassName,
              )}
            />
          )}
          <Tabs
            className="min-w-0 flex-1"
            onValueChange={(next) => changeMode(next === 'file' ? 'file' : 'link')}
            value={mode}
          >
            <TabsList>
              <TabsTrigger value="link">Link</TabsTrigger>
              <TabsTrigger value="file">Plik</TabsTrigger>
            </TabsList>
            <TabsContent value="link">
              <Input
                {...control}
                className="h-10"
                inputMode="url"
                name={name}
                onChange={onChange}
                placeholder="https://"
                value={value}
              />
            </TabsContent>
            <TabsContent value="file">
              <Input
                {...control}
                accept={ACCEPTED_TYPES.join(',')}
                className="h-10 py-2"
                onChange={({ target }) => selectFile(target.files?.[0])}
                type="file"
              />
            </TabsContent>
          </Tabs>
        </div>
      )}
    />
  );
}
