import { AccountMenu, BanGate } from 'auth/components';
import { CharacterSwitcher } from 'characters/components';
import { SiteHeader } from 'common/components';

export default function SiteLayout({ children }: LayoutProps<'/'>) {
  return (
    <BanGate>
      <SiteHeader accountMenu={<AccountMenu characterSwitcher={<CharacterSwitcher />} />} />
      {children}
    </BanGate>
  );
}
