import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
} from "@tanstack/react-router";
import { parseListSearch } from "@/pages/explore/search";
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
  validateSearch: parseListSearch,
  component: lazyRouteComponent(() => import("@/pages/explore/explore-page"), "ExplorePage"),
});

const userRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/u/$username",
  validateSearch: parseListSearch,
  component: lazyRouteComponent(() => import("@/pages/user/user-page"), "UserPage"),
});

const snippetRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/s/$id",
  component: lazyRouteComponent(() => import("@/pages/snippet/snippet-page"), "SnippetPage"),
});

const routeTree = rootRoute.addChildren([exploreRoute, userRoute, snippetRoute]);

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
