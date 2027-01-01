import { PendingCardList } from '../../components';

export function PendingCardsPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-10">
      <p className="font-mono text-xs text-accent-text">MODERACJA</p>
      <h1 className="text-4xl font-bold tracking-tighter">Karty do zatwierdzenia</h1>
      <PendingCardList />
    </main>
  );
}
