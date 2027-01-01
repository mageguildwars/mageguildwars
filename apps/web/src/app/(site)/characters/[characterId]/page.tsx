import type { Metadata } from 'next';

import { CharacterPage } from 'characters/pages';
import { CardModeration, CharacterDeletion } from 'moderation/components';

export const metadata: Metadata = { title: 'Karta postaci · MageGuildWars' };

export default function CharacterRoute({ params }: PageProps<'/characters/[characterId]'>) {
  return (
    <CharacterPage
      moderation={
        <>
          <CardModeration params={params} />
          <CharacterDeletion params={params} />
        </>
      }
      params={params}
    />
  );
}
