import type { Metadata } from 'next';

import { CharacterPage } from 'characters/pages';
import { CardModeration } from 'moderation/components';

export const metadata: Metadata = { title: 'Karta postaci · MageGuildWars' };

export default function CharacterRoute({ params }: PageProps<'/characters/[characterId]'>) {
  return <CharacterPage moderation={<CardModeration params={params} />} params={params} />;
}
