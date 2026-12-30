import { AuthHeading, SignInForm, TextLink } from '../../components';

export function LoginPage() {
  return (
    <>
      <AuthHeading title="Zaloguj się" />
      <SignInForm />
      <p className="text-center text-sm text-muted-foreground">
        Nie masz konta? <TextLink href="/register">Załóż konto</TextLink>
      </p>
    </>
  );
}
