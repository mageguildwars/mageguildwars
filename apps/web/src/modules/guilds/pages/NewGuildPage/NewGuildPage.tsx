import { GuildForm, GuildManagerOnly } from '../../components';

export function NewGuildPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-10">
      <p className="font-mono text-xs text-accent-text">GILDIE</p>
      <h1 className="text-4xl font-bold tracking-tighter">Nowa gildia</h1>
      <GuildManagerOnly>
        <GuildForm />
      </GuildManagerOnly>
    </main>
  );
}
