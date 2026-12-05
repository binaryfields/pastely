import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { Providers } from "@/app/providers";
import { createAppRouter } from "@/app/router";

export function testQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: 0 } } });
}

/** Renders a component that needs only server state (no router). */
export function renderWithQuery(ui: ReactElement, queryClient: QueryClient = testQueryClient()) {
  const user = userEvent.setup();
  const result = render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
  return { ...result, user, queryClient };
}

/** Renders the whole app at a URL with the real route tree. */
export function renderApp(path: string) {
  window.history.replaceState(null, "", path);
  const queryClient = testQueryClient();
  const router = createAppRouter(queryClient);
  const user = userEvent.setup();
  const result = render(
    <Providers queryClient={queryClient}>
      <RouterProvider router={router} />
    </Providers>,
  );
  return { ...result, user, router, queryClient };
}
