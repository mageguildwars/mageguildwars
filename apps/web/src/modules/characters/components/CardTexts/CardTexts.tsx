import { BbCodeField } from 'common/components';
import type { FieldProps } from 'common/hooks';

import { OptionalMark } from '../OptionalMark';

type CardTextsProps = { getFieldProps: (name: string) => FieldProps; isOwnText: boolean };

export function CardTexts({ getFieldProps, isOwnText }: CardTextsProps) {
  return (
    <>
      <BbCodeField {...getFieldProps('appearance')} isOwnText={isOwnText} label="Wygląd" />
      <BbCodeField {...getFieldProps('personality')} isOwnText={isOwnText} label="Charakter" />
      <BbCodeField {...getFieldProps('backstory')} isOwnText={isOwnText} label="Historia" />
      <BbCodeField
        {...getFieldProps('trivia')}
        isOwnText={isOwnText}
        label="Ciekawostki"
        labelAction={<OptionalMark />}
      />
    </>
  );
}
