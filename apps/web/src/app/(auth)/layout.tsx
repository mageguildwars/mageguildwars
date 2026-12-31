import { AuthShell } from 'auth/components';

export default function AuthLayout({ children }: LayoutProps<'/'>) {
  return <AuthShell>{children}</AuthShell>;
}
