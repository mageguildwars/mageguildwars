import { GuildDirectory } from '../../components';

export function GuildsPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-10">
      <p className="font-mono text-xs text-accent-text">GILDIE KRÓLESTWA FIORE</p>
      <h1 className="text-4xl font-bold tracking-tighter">Gildie</h1>
      <p className="text-muted-foreground">Każda postać gracza należy do gildii.</p>
      <GuildDirectory />
    </main>
  );
}
