import type { Metadata } from 'next';

import { AccountPage } from 'auth/pages';
import { MyCharacterList } from 'characters/components';

export const metadata: Metadata = { title: 'Ustawienia konta · MageGuildWars' };

export default function AccountRoute() {
  return <AccountPage characterList={<MyCharacterList />} />;
}
