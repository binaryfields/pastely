import { QueryClient } from "@tanstack/react-query";
import { isApiError } from "@/shared/api/errors";

/**
 * Queries retry network failures up to twice and never retry 4xx. Mutations are never retried
 * automatically; a replayed like or publish could undo or duplicate the first (PRD §7.3).
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: (failureCount, error) =>
          failureCount < 2 && (!isApiError(error) || error.kind === "network" || error.kind === "timeout"),
        refetchOnWindowFocus: false,
      },
      mutations: { retry: 0 },
    },
  });
}
