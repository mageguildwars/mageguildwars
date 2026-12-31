'use client';

import { getApiUrl } from 'common/api';
import { Button, Separator } from 'common/components';

import { GoogleIcon } from '../GoogleIcon';

export function GoogleSignIn() {
  // A whole page load, not a request: the API redirects the browser to Google
  const handleClick = () => window.location.assign(new URL(`${getApiUrl()}/auth/google`));

  return (
    <>
      <Button className="h-10" onClick={handleClick} variant="outline">
        <GoogleIcon />
        Kontynuuj z Google
      </Button>
      <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground">
        <Separator className="flex-1" />
        LUB
        <Separator className="flex-1" />
      </div>
    </>
  );
}
