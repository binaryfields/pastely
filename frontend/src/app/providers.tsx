import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useEffect } from "react";
import { snippetKeys } from "@/features/snippets";
import { sessionStore } from "@/shared/session/store";
import { toast } from "@/shared/ui/sonner";

/**
 * Keeps server state consistent with the session: when the identity changes (sign-in, sign-out,
 * another tab), cached snippet details are dropped because `liked` depends on who asks (PRD §7.4).
 */
function SessionCacheSync({ queryClient }: { queryClient: QueryClient }) {
  useEffect(() => {
    let sessionId = sessionStore.get()?.sessionId ?? null;
    const unsubscribe = sessionStore.subscribe(() => {
      const next = sessionStore.get()?.sessionId ?? null;
      if (next !== sessionId) {
        sessionId = next;
        queryClient.removeQueries({ queryKey: snippetKeys.details() });
      }
    });
    const unsubscribeExpired = sessionStore.onExpired(() => {
      toast.warning("Your session has expired. Please sign in again.");
    });
    return () => {
      unsubscribe();
      unsubscribeExpired();
    };
  }, [queryClient]);
  return null;
}

export function Providers({ queryClient, children }: { queryClient: QueryClient; children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionCacheSync queryClient={queryClient} />
      {children}
    </QueryClientProvider>
  );
}
