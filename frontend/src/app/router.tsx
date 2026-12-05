import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
  redirect,
} from "@tanstack/react-router";
import { parseListSearch } from "@/pages/explore/search";
import { NotFoundPage } from "@/pages/not-found/not-found-page";
import { safeNext } from "@/shared/lib/redirect";
import { sessionStore } from "@/shared/session/store";
import { RootLayout } from "./layout/root-layout";
import { RouteError } from "./layout/route-error";

interface RouterContext {
  queryClient: QueryClient;
}

interface AuthSearch {
  next?: string;
  /** Why sign-in appeared (PRD A-10). */
  reason?: "expired";
}

function parseAuthSearch(search: Record<string, unknown>): AuthSearch {
  const result: AuthSearch = {};
  if (typeof search.next === "string" && search.next !== "") result.next = search.next;
  if (search.reason === "expired") result.reason = "expired";
  return result;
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

const newSnippetRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/new",
  beforeLoad: ({ location }) => {
    if (!sessionStore.get()) throw redirect({ to: "/login", search: { next: location.href } });
  },
  component: lazyRouteComponent(() => import("@/pages/new-snippet/new-snippet-page"), "NewSnippetPage"),
});

/** Signed-in visitors skip the auth pages (PRD §6.1). */
const redirectIfSignedIn = ({ search }: { search: { next?: string } }) => {
  if (sessionStore.get()) throw redirect({ href: safeNext(search.next) });
};

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  validateSearch: parseAuthSearch,
  beforeLoad: redirectIfSignedIn,
  component: lazyRouteComponent(() => import("@/pages/login/login-page"), "LoginPage"),
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/register",
  validateSearch: parseAuthSearch,
  beforeLoad: redirectIfSignedIn,
  component: lazyRouteComponent(() => import("@/pages/register/register-page"), "RegisterPage"),
});

const routeTree = rootRoute.addChildren([
  exploreRoute,
  userRoute,
  snippetRoute,
  newSnippetRoute,
  loginRoute,
  registerRoute,
]);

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
  /** Carries the email from "Sign in instead" without putting it in the URL (PRD A-11). */
  interface HistoryState {
    email?: string;
  }

  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
