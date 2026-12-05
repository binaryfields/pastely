import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, createRoute, createRouter } from "@tanstack/react-router";
import { ExplorePage } from "@/pages/explore/explore-page";
import { NotFoundPage } from "@/pages/not-found/not-found-page";
import { RootLayout } from "./layout/root-layout";
import { RouteError } from "./layout/route-error";

interface RouterContext {
  queryClient: QueryClient;
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFoundPage,
  errorComponent: RouteError,
});

const exploreRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: ExplorePage,
});

const routeTree = rootRoute.addChildren([exploreRoute]);

export function createAppRouter(queryClient: QueryClient) {
  return createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Never preload: a snippet detail fetch counts a view (PRD D-9).
    defaultPreload: false,
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
