import { TitleList, TitleManagerOnly } from '../../components';

export function TitlesPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-10">
      <p className="font-mono text-xs text-accent-text">ADMINISTRACJA</p>
      <h1 className="text-4xl font-bold tracking-tighter">Tytuły</h1>
      <TitleManagerOnly>
        <TitleList />
      </TitleManagerOnly>
    </main>
  );
}
