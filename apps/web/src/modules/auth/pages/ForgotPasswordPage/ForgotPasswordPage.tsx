import { AuthHeading, ForgotPasswordForm, TextLink } from '../../components';

export function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading title="Reset hasła">
        Podaj e-mail konta. Wyślemy link do ustawienia nowego hasła, ważny 1 godzinę.
      </AuthHeading>
      <ForgotPasswordForm />
      <TextLink href="/login" className="text-center">
        Wróć do logowania
      </TextLink>
    </>
  );
}
