import { MutationCache, QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ApiClientError,
  getApiErrorMessage,
  SessionExpiredError,
} from "@/shared/api/client";

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      successMessage?: string;
      errorMessage?: string;
    };
  }
}

export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onSuccess: (_data, _variables, _context, mutation) => {
      if (mutation.meta?.successMessage) {
        toast.success(mutation.meta.successMessage);
      }
    },
    onError: (error, _variables, _context, mutation) => {
      // The session-expiry path already logs out and toasts once.
      if (error instanceof SessionExpiredError) return;
      toast.error(
        getApiErrorMessage(
          error,
          mutation.meta?.errorMessage ?? "Something went wrong",
        ),
      );
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      retry: (failureCount, error) => {
        // A 4xx will not succeed on retry.
        if (error instanceof ApiClientError && error.status < 500) {
          return false;
        }
        return failureCount < 1;
      },
    },
  },
});
