'use client';

import { useState } from 'react';

import {
  type CharacterCardField,
  characterCardSchema,
  type CharacterSource,
  getUploadedFileName,
  REQUIRED_CARD_FIELDS,
} from '@mageguildwars/contracts';
import { useCurrentUser } from 'common/api';
import { Button, CharacterStatusBadge, FormAlert } from 'common/components';
import { useForm } from 'common/hooks';

import { useSaveCharacter } from '../../api';
import { CardBasics } from '../CardBasics';
import { CardCompleteness } from '../CardCompleteness';
import { CardPortrait } from '../CardPortrait';
import { CardStepList } from '../CardStepList';
import { CardTexts } from '../CardTexts';
import { listSteps } from './steps';

type CardFormProps = { character: CharacterSource };

const getInitialValues = (character: CharacterSource): Record<string, string> => {
  const { avatar, editableFields } = character;
  const values = Object.fromEntries(editableFields.map((field) => [field, character[field] ?? '']));

  // The address of an uploaded file is not a link, so it only shows as the current image
  return avatar && getUploadedFileName(avatar) ? { ...values, avatar: '' } : values;
};

export function CardForm({ character }: CardFormProps) {
  const { data: user } = useCurrentUser();
  const saveCharacter = useSaveCharacter(character.id);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const { fieldErrors, formError, getFieldProps, handleSubmit, isSubmitting, setValue } = useForm({
    initialValues: getInitialValues(character),
    onSubmit: async (input) => {
      await saveCharacter.mutateAsync({ avatarFile, input });

      // Otherwise the next save would send the file again, or bring back a link it has replaced
      if (avatarFile) {
        setAvatarFile(null);
        setValue('avatar', '');
      }

      setIsSaved(true);
    },
    schema: characterCardSchema,
  });

  const { avatar, editableFields, role, status } = character;
  const isPlayer = role === 'player';
  const isOwnText = user?.activeCharacter?.id === character.id;
  const steps = listSteps(editableFields);
  // The card may change its state in the meantime and lose some of the steps
  const currentIndex = Math.min(stepIndex, steps.length - 1);
  const wrongSteps = steps.filter(({ fields }) => fields.some((field) => fieldErrors[field]));

  const isFilled = (field: CharacterCardField) =>
    field === 'avatar'
      ? Boolean(avatarFile ?? (getFieldProps(field).value || avatar))
      : Boolean(
          editableFields.includes(field) ? getFieldProps(field).value.trim() : character[field],
        );

  return (
    <form
      className="flex flex-col gap-6"
      noValidate
      onChange={() => setIsSaved(false)}
      onSubmit={handleSubmit}
    >
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-4xl font-bold tracking-tighter wrap-anywhere">{character.firstName}</h1>
        {isPlayer && <CharacterStatusBadge status={status} />}
      </header>
      {steps.length > 1 && (
        <CardStepList
          currentIndex={currentIndex}
          onSelect={setStepIndex}
          steps={steps}
          wrongSteps={wrongSteps}
        />
      )}
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="flex min-w-0 flex-col gap-6">
          {formError && <FormAlert>{formError}</FormAlert>}
          {wrongSteps.length > 0 && (
            <FormAlert>
              Nie zapisano. Popraw pola: {wrongSteps.map(({ label }) => label).join(', ')}.
            </FormAlert>
          )}
          {/* Hidden steps stay mounted to keep the chosen file and the undo history */}
          {steps.map(({ id }, index) => (
            <div key={id} className="flex flex-col gap-6" hidden={index !== currentIndex}>
              {id === 'basics' && <CardBasics getFieldProps={getFieldProps} isPlayer={isPlayer} />}
              {id === 'portrait' && (
                <CardPortrait
                  currentAvatar={avatar}
                  getFieldProps={getFieldProps}
                  isOwnText={isOwnText}
                  isPlayer={isPlayer}
                  onFileChange={setAvatarFile}
                />
              )}
              {id === 'texts' && <CardTexts getFieldProps={getFieldProps} isOwnText={isOwnText} />}
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3 border-t pt-6">
            {steps.length > 1 && (
              <>
                <Button
                  className="h-10"
                  disabled={currentIndex === 0}
                  onClick={() => setStepIndex(currentIndex - 1)}
                  type="button"
                  variant="outline"
                >
                  Wstecz
                </Button>
                <Button
                  className="h-10"
                  disabled={currentIndex === steps.length - 1}
                  onClick={() => setStepIndex(currentIndex + 1)}
                  type="button"
                  variant="outline"
                >
                  Dalej
                </Button>
              </>
            )}
            <Button className="h-10 sm:ml-auto" disabled={isSubmitting} type="submit">
              {status === 'draft' ? 'Zapisz szkic' : 'Zapisz zmiany'}
            </Button>
            <p className="w-full text-sm text-muted-foreground sm:text-right" role="status">
              {isSaved && 'Zapisano.'}
            </p>
          </div>
        </div>
        {isPlayer && status !== 'approved' && (
          <CardCompleteness missing={REQUIRED_CARD_FIELDS.filter((field) => !isFilled(field))} />
        )}
      </div>
    </form>
  );
}
