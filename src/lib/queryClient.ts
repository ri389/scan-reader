import { QueryClient } from '@tanstack/react-query';

import { HttpError } from '@/api/http';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      // The HTTP client already retries 429 / 5xx with backoff.
      retry: (failureCount, error) =>
        !(error instanceof HttpError && error.status < 500) && failureCount < 1,
      refetchOnWindowFocus: false,
    },
  },
});
