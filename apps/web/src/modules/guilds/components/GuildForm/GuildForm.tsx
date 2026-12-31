'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { getUploadedFileName, guildSchema, type GuildSource } from '@mageguildwars/contracts';
import { BbCodeField, Button, FormAlert, ImageField, TextField } from 'common/components';
import { useForm } from 'common/hooks';

import { useSaveGuild } from '../../api';

type GuildFormProps = {
  /** Left out when a new guild is being created */
  guild?: GuildSource;
};

export function GuildForm({ guild }: GuildFormProps) {
  const router = useRouter();
  const saveGuild = useSaveGuild(guild?.id);
  const [crestFile, setCrestFile] = useState<File | null>(null);
  const { formError, getFieldProps, handleSubmit, isSubmitting } = useForm({
    initialValues: {
      // The address of an uploaded file is not a link, so it only shows as the current image
      crest: guild && !getUploadedFileName(guild.crest) ? guild.crest : '',
      description: guild?.description ?? '',
      headquarters: guild?.headquarters ?? '',
      name: guild?.name ?? '',
    },
    onSubmit: async (input) => {
      const id = await saveGuild.mutateAsync({ crestFile, input });
      router.push(`/guilds/${id}`);
    },
    schema: guildSchema,
  });

  return (
    <form className="flex flex-col gap-6" noValidate onSubmit={handleSubmit}>
      {formError && <FormAlert>{formError}</FormAlert>}
      <TextField {...getFieldProps('name')} autoComplete="off" label="Nazwa" />
      <TextField
        {...getFieldProps('headquarters')}
        autoComplete="off"
        hint="Opcjonalna, np. Magnolia."
        label="Siedziba"
      />
      <ImageField
        {...getFieldProps('crest')}
        currentImage={guild?.crest}
        label="Herb"
        onFileChange={setCrestFile}
      />
      <BbCodeField
        {...getFieldProps('description')}
        hasAuthor={false}
        hint="Początek opisu widać na liście gildii, bez ukrytych fragmentów."
        label="Opis"
      />
      <Button className="h-10 sm:self-start" disabled={isSubmitting} type="submit">
        {guild ? 'Zapisz zmiany' : 'Załóż gildię'}
      </Button>
    </form>
  );
}
