'use client';

import { createStaffProfileSchema, ROLE_NAMES, STAFF_ROLE_KEYS } from '@mageguildwars/contracts';
import { Button, FormAlert, NativeSelectOption, SelectField, TextField } from 'common/components';
import { useForm } from 'common/hooks';

import { useCreateStaffProfile } from '../../api';

type StaffProfileFormProps = { accountId: string };

export function StaffProfileForm({ accountId }: StaffProfileFormProps) {
  const createStaffProfile = useCreateStaffProfile(accountId);
  const { formError, getFieldProps, handleSubmit, isSubmitting, reset } = useForm({
    initialValues: { firstName: '', role: '' },
    onSubmit: async (input) => {
      await createStaffProfile.mutateAsync(input);
      reset();
    },
    schema: createStaffProfileSchema,
  });

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      <h3 className="font-medium">Nowy profil służbowy</h3>
      {formError && <FormAlert>{formError}</FormAlert>}
      <TextField
        {...getFieldProps('firstName')}
        autoComplete="off"
        hint="Musi być unikalna, także wśród imion postaci."
        label="Nazwa"
      />
      <SelectField {...getFieldProps('role')} label="Rola">
        <NativeSelectOption value="">Wybierz…</NativeSelectOption>
        {STAFF_ROLE_KEYS.map((key) => (
          <NativeSelectOption key={key} value={key}>
            {ROLE_NAMES[key]}
          </NativeSelectOption>
        ))}
      </SelectField>
      <Button className="h-10 sm:self-start" disabled={isSubmitting} type="submit">
        Załóż profil
      </Button>
    </form>
  );
}
