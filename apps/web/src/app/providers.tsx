'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { type ReactNode, useState } from 'react';

import { ApiError } from 'common/api';

const NON_RETRYABLE_STATUSES = new Set([401, 403, 404]);
const MAX_RETRIES = 2;

const shouldRetry = (failureCount: number, error: Error) =>
  !(error instanceof ApiError && NON_RETRYABLE_STATUSES.has(error.status)) &&
  failureCount < MAX_RETRIES;

export function Providers({ children }: { children: ReactNode }) {
  // Created per component instance: a module-level client would be shared between server requests (users)
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: shouldRetry,
            staleTime: 30_000,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools />
    </QueryClientProvider>
  );
}
