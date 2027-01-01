'use client';

import { useRouter } from 'next/navigation';

import { type CharacterTitle, titleSchema } from '@mageguildwars/contracts';
import { Button, FormAlert, TextAreaField, TextField } from 'common/components';
import { useForm } from 'common/hooks';

import { useSaveTitle } from '../../api';

type TitleFormProps = {
  /** Left out when a new title is being created */
  title?: CharacterTitle;
};

export function TitleForm({ title }: TitleFormProps) {
  const router = useRouter();
  const saveTitle = useSaveTitle(title?.id);
  const { formError, getFieldProps, handleSubmit, isSubmitting, reset } = useForm({
    initialValues: { description: title?.description ?? '', name: title?.name ?? '' },
    onSubmit: async (input) => {
      const id = await saveTitle.mutateAsync(input);

      if (title) {
        router.push('/moderation/titles');
        return;
      }

      // Next.js keeps the page that is left, and the next title has to start empty
      reset();
      router.push(`/moderation/titles/${id}`);
    },
    schema: titleSchema,
  });

  return (
    <form className="flex flex-col gap-6" noValidate onSubmit={handleSubmit}>
      {formError && <FormAlert>{formError}</FormAlert>}
      <TextField {...getFieldProps('name')} autoComplete="off" label="Nazwa" />
      <TextAreaField
        {...getFieldProps('description')}
        hint="Za co jest przyznawany. Widzi go każdy, kto kliknie tytuł na karcie."
        label="Opis"
      />
      <Button className="h-10 sm:self-start" disabled={isSubmitting} type="submit">
        {title ? 'Zapisz zmiany' : 'Utwórz tytuł'}
      </Button>
    </form>
  );
}
