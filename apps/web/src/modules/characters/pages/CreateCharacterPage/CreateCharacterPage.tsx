import Link from 'next/link';

import { CreateCharacterForm } from '../../components';

export function CreateCharacterPage() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 px-4 py-16">
      <p className="font-mono text-xs text-accent-text">KONTO AKTYWNE</p>
      <h1 className="text-4xl font-bold tracking-tighter">Jak ma na imię Twoja postać?</h1>
      <CreateCharacterForm />
      <Link
        href="/"
        className="text-center text-sm text-muted-foreground underline-offset-4 hover:underline"
      >
        Najpierw się rozejrzę
      </Link>
    </main>
  );
}
