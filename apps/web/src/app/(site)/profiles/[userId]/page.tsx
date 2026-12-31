import type { Metadata } from 'next';

import { ProfilePage } from 'characters/pages';
import { AccountModeration } from 'moderation/components';

export const metadata: Metadata = { title: 'Profil gracza · MageGuildWars' };

export default function ProfileRoute({ params }: PageProps<'/profiles/[userId]'>) {
  return <ProfilePage moderation={<AccountModeration params={params} />} params={params} />;
}
