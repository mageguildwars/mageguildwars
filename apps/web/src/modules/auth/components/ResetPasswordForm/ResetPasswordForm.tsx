'use client';

import Link from 'next/link';
import { use } from 'react';

import { resetPasswordSchema } from '@mageguildwars/contracts';
import { Button, buttonVariants } from 'common/components';
import { useForm } from 'common/hooks';

import { useResetPassword } from '../../api';
import type { LinkSearchParams } from '../../models';
import { AuthHeading } from '../AuthHeading';
import { FormAlert } from '../FormAlert';
import { NewPasswordField } from '../NewPasswordField';
import { TextLink } from '../TextLink';

type ResetPasswordFormProps = { searchParams: LinkSearchParams };

const passwordOnlySchema = resetPasswordSchema.pick({ password: true });

export function ResetPasswordForm({ searchParams }: ResetPasswordFormProps) {
  const { token } = use(searchParams);
  const resetPassword = useResetPassword();
  const { formError, getFieldProps, handleSubmit, isSubmitting } = useForm({
    initialValues: { password: '' },
    onSubmit: ({ password }) =>
      resetPassword.mutateAsync({ password, token: typeof token === 'string' ? token : '' }),
    schema: passwordOnlySchema,
  });

  if (resetPassword.isSuccess) {
    return (
      <>
        <AuthHeading title="Hasło zmienione">
          Wylogowaliśmy Cię ze wszystkich urządzeń. Zaloguj się nowym hasłem.
        </AuthHeading>
        <Link href="/login" className={buttonVariants({ className: 'h-10' })}>
          Zaloguj się
        </Link>
      </>
    );
  }

  return (
    <>
      <AuthHeading title="Ustaw nowe hasło" />
      <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
        {formError && (
          <FormAlert>
            {formError} <TextLink href="/forgot-password">Wyślij nowy link</TextLink>
          </FormAlert>
        )}
        <NewPasswordField {...getFieldProps('password')} label="Nowe hasło" />
        <Button className="h-10" disabled={isSubmitting} type="submit">
          Zapisz hasło
        </Button>
      </form>
    </>
  );
}
