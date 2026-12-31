'use client';

import { useForgotPassword } from '../../api';
import { EmailRequestForm } from '../EmailRequestForm';

export function ForgotPasswordForm() {
  const forgotPassword = useForgotPassword();

  return (
    <EmailRequestForm
      onSubmit={forgotPassword.mutateAsync}
      successMessage="Jeśli konto z tym adresem istnieje i jest potwierdzone, link już do Ciebie idzie."
    />
  );
}
