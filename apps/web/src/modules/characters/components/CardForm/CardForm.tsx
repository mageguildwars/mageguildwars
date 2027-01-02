'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type SubmitEvent, useRef, useState } from 'react';

import {
  type CharacterCardField,
  characterCardSchema,
  type CharacterSource,
  getUploadedFileName,
  isStoryOpen,
  REQUIRED_CARD_FIELDS,
} from '@mageguildwars/contracts';
import { useCurrentUser } from 'common/api';
import { Button, buttonVariants, CharacterStatusBadge, FormAlert } from 'common/components';
import { type FieldProps, useForm } from 'common/hooks';
import { cn } from 'common/utils';

import { useSaveCharacter, useSubmitCard } from '../../api';
import { CardBasics } from '../CardBasics';
import { CardChecklist } from '../CardChecklist';
import { CardCompleteness } from '../CardCompleteness';
import { CardPortrait } from '../CardPortrait';
import { CardStepList } from '../CardStepList';
import { CardTexts } from '../CardTexts';
import { RejectionNotice } from '../RejectionNotice';
import { listSteps } from './steps';

type CardFormProps = { character: CharacterSource };

const SEND_ACTION = 'send';

const getInitialValues = (character: CharacterSource): Record<string, string> => {
  const { avatar, editableFields } = character;
  const values = Object.fromEntries(editableFields.map((field) => [field, character[field] ?? '']));

  // The address of an uploaded file is not a link, so it only shows as the current image
  return avatar && getUploadedFileName(avatar) ? { ...values, avatar: '' } : values;
};

export function CardForm({ character }: CardFormProps) {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const saveCharacter = useSaveCharacter(character.id);
  const submitCard = useSubmitCard(character.id);
  const isSending = useRef(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const { fieldErrors, formError, handleSubmit, isSubmitting, setValue, ...form } = useForm({
    initialValues: getInitialValues(character),
    onSubmit: async (input) => {
      await saveCharacter.mutateAsync({ avatarFile, input });

      // Otherwise the next save would send the file again, or bring back a link it has replaced
      if (avatarFile) {
        setAvatarFile(null);
        setValue('avatar', '');
      }

      setIsSaved(true);

      if (isSending.current) {
        await submitCard.mutateAsync();
        router.push(`/characters/${character.id}`);
      }
    },
    schema: characterCardSchema,
  });

  const { avatar, editableFields, rejectionReason, role, status } = character;
  const isPlayer = role === 'player';
  const isOwnText = user?.activeCharacter?.id === character.id;
  const canSend =
    isPlayer &&
    isOwnText &&
    (status === 'draft' || status === 'rejected') &&
    editableFields.includes('birthDate');
  const steps = listSteps(editableFields, { canSend });
  // The card may change its state in the meantime and lose some of the steps
  const currentIndex = Math.min(stepIndex, steps.length - 1);
  const wrongSteps = steps.filter(({ fields }) => fields.some((field) => fieldErrors[field]));

  const getFieldProps = (name: string): FieldProps => {
    const { onChange, ...props } = form.getFieldProps(name);

    return {
      ...props,
      onChange: (event) => {
        setIsSaved(false);
        onChange(event);
      },
    };
  };

  const handleFileChange = (file: File | null) => {
    setIsSaved(false);
    setAvatarFile(file);
  };

  const isFilled = (field: CharacterCardField) =>
    field === 'avatar'
      ? Boolean(avatarFile ?? (getFieldProps(field).value || avatar))
      : Boolean(
          editableFields.includes(field) ? getFieldProps(field).value.trim() : character[field],
        );

  const handleFormSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    const { submitter } = event.nativeEvent;
    isSending.current = submitter instanceof HTMLButtonElement && submitter.value === SEND_ACTION;
    handleSubmit(event);
  };

  const missing = REQUIRED_CARD_FIELDS.filter((field) => !isFilled(field));

  return (
    <form className="flex flex-col gap-6" noValidate onSubmit={handleFormSubmit}>
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-4xl font-bold tracking-tighter wrap-anywhere">{character.firstName}</h1>
        {isPlayer && <CharacterStatusBadge status={status} />}
        {isPlayer && status !== 'draft' && (
          <Link
            href={`/characters/${character.id}`}
            className={cn(buttonVariants({ variant: 'outline' }), 'ml-auto')}
          >
            Zobacz kartę
          </Link>
        )}
      </header>
      {rejectionReason && <RejectionNotice reason={rejectionReason} status={status} />}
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
              {id === 'basics' && (
                <CardBasics character={character} getFieldProps={getFieldProps} />
              )}
              {id === 'portrait' && (
                <CardPortrait
                  currentAvatar={avatar}
                  getFieldProps={getFieldProps}
                  isOwnText={isOwnText}
                  isPlayer={isPlayer}
                  onFileChange={handleFileChange}
                />
              )}
              {id === 'texts' && <CardTexts getFieldProps={getFieldProps} isOwnText={isOwnText} />}
              {id === 'send' && <CardChecklist missing={missing} />}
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
            <Button
              className="h-10 sm:ml-auto"
              disabled={isSubmitting}
              type="submit"
              variant={steps[currentIndex]?.id === 'send' ? 'outline' : 'default'}
            >
              {status === 'draft' ? 'Zapisz szkic' : 'Zapisz zmiany'}
            </Button>
            {/* After the other one, which Enter uses as the first in the form */}
            {steps[currentIndex]?.id === 'send' && (
              <Button
                className="h-10"
                disabled={isSubmitting || missing.length > 0}
                type="submit"
                value={SEND_ACTION}
              >
                Zapisz i wyślij
              </Button>
            )}
            <p className="w-full text-sm text-muted-foreground sm:text-right" role="status">
              {isSaved && 'Zapisano.'}
            </p>
          </div>
        </div>
        {isPlayer && isStoryOpen(status) && <CardCompleteness missing={missing} />}
      </div>
    </form>
  );
}
