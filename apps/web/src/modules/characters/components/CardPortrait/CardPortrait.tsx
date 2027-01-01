import { BbCodeField, ImageField } from 'common/components';
import type { FieldProps } from 'common/hooks';

import { OptionalMark } from '../OptionalMark';

type CardPortraitProps = {
  currentAvatar: null | string;
  getFieldProps: (name: string) => FieldProps;
  isOwnText: boolean;
  isPlayer: boolean;
  onFileChange: (file: File | null) => void;
};

export function CardPortrait({
  currentAvatar,
  getFieldProps,
  isOwnText,
  isPlayer,
  onFileChange,
}: CardPortraitProps) {
  return (
    <>
      <ImageField
        {...getFieldProps('avatar')}
        // A saved avatar replaces the preview of the file it came from
        key={currentAvatar}
        currentImage={currentAvatar ?? undefined}
        label="Avatar"
        labelAction={!isPlayer && <OptionalMark />}
        onFileChange={onFileChange}
        previewClassName="h-36 w-24 object-cover"
      />
      <BbCodeField
        {...getFieldProps('signature')}
        hint="Widać ją pod postami tej postaci. Najwyżej 1000 znaków."
        isOwnText={isOwnText}
        label="Sygnatura"
        labelAction={<OptionalMark />}
      />
    </>
  );
}
