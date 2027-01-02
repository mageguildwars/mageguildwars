'use client';

import {
  getPermissionLabel,
  type PermissionKey,
  restrictionSchema,
} from '@mageguildwars/contracts';
import { Button, FormAlert, SelectField, TextAreaField } from 'common/components';
import { useForm } from 'common/hooks';

import { useRestrictAccount } from '../../api';

type RestrictionFormProps = { accountId: string; permissions: PermissionKey[] };

export function RestrictionForm({ accountId, permissions }: RestrictionFormProps) {
  const restrictAccount = useRestrictAccount(accountId);
  const { formError, getFieldProps, handleSubmit, isSubmitting, reset } = useForm({
    initialValues: { permission: '', reason: '' },
    onSubmit: async (input) => {
      await restrictAccount.mutateAsync(input);
      reset();
    },
    schema: restrictionSchema,
  });

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
      {formError && <FormAlert>{formError}</FormAlert>}
      <SelectField
        {...getFieldProps('permission')}
        label="Uprawnienie"
        options={permissions.map((permission) => ({
          label: getPermissionLabel(permission),
          value: permission,
        }))}
        placeholder="Wybierz…"
      />
      <TextAreaField
        {...getFieldProps('reason')}
        hint="Zobaczy go właściciel konta."
        label="Powód"
      />
      <Button className="h-10 sm:self-start" disabled={isSubmitting} type="submit">
        Zablokuj uprawnienie
      </Button>
    </form>
  );
}
