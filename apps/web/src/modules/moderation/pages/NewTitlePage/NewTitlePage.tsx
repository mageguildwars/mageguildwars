import { TitleForm, TitleManagerOnly } from '../../components';

export function NewTitlePage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-10">
      <p className="font-mono text-xs text-accent-text">TYTUŁY</p>
      <h1 className="text-4xl font-bold tracking-tighter">Nowy tytuł</h1>
      <TitleManagerOnly>
        <TitleForm />
      </TitleManagerOnly>
    </main>
  );
}
