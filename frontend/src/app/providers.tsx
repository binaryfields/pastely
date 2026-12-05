import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useEffect } from "react";
import { sessionStore } from "@/shared/session/store";
import { toast } from "@/shared/ui/sonner";

function SessionNotices() {
  useEffect(
    () =>
      sessionStore.onExpired(() => {
        toast.warning("Your session has expired. Please sign in again.");
      }),
    [],
  );
  return null;
}

export function Providers({ queryClient, children }: { queryClient: QueryClient; children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionNotices />
      {children}
    </QueryClientProvider>
  );
}
