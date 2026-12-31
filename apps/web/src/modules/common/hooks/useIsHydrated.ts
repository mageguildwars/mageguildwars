import { useSyncExternalStore } from 'react';

const subscribe = () => () => undefined;

/** `false` on the server and while hydrating; guards cached data read inside a late `<Suspense>` boundary */
export const useIsHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
