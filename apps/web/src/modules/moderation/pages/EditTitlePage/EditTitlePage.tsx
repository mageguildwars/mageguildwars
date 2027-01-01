import { Suspense } from 'react';

import { EditTitle, TitleManagerOnly } from '../../components';

type EditTitlePageProps = { params: Promise<{ titleId: string }> };

export function EditTitlePage({ params }: EditTitlePageProps) {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-10">
      <p className="font-mono text-xs text-accent-text">TYTUŁY</p>
      <h1 className="text-4xl font-bold tracking-tighter">Edycja tytułu</h1>
      <Suspense>
        <TitleManagerOnly>
          <EditTitle params={params} />
        </TitleManagerOnly>
      </Suspense>
    </main>
  );
}
