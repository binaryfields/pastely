import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Fragment, lazy, Suspense } from "react";
import { useBreadcrumbTrail } from "@/shared/hooks/use-breadcrumbs";
import { useIsMobile } from "@/shared/hooks/use-media-query";
import { useSession } from "@/shared/session/store";
import { Button } from "@/shared/ui/button";
import { OnlineStatus } from "./online-status";
import { ThemeToggle } from "./theme-toggle";

// The menu pulls in Radix menus and popper; load it only for signed-in visitors (PRD §8).
const UserMenu = lazy(() => import("./user-menu").then((m) => ({ default: m.UserMenu })));

export function Logo() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--brand)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h2" />
      <path d="M16 4h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-2" />
      <path d="M9 12h6" />
    </svg>
  );
}

export function Header() {
  const session = useSession();
  const crumbs = useBreadcrumbTrail();
  const href = useRouterState({ select: (state) => state.location.href });
  const router = useRouter();
  const isMobile = useIsMobile();

  return (
    <header className="border-hairline-soft flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 sm:px-7">
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-x-4">
        <Link to="/" className="text-foreground flex items-center gap-2.5 text-lg font-semibold no-underline">
          <Logo />
          pastely
        </Link>
        {/* Mobile (PRD G-10): the brand only; pages carry their own context. */}
        {!isMobile &&
          crumbs.map((crumb, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: crumbs are positional
            <Fragment key={`${crumb.label}-${index}`}>
              <span aria-hidden="true" className="text-crumb-sep text-xl">
                /
              </span>
              {crumb.href ? (
                <a
                  href={crumb.href}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                    event.preventDefault();
                    router.history.push(crumb.href ?? "/");
                  }}
                  className="text-muted-foreground hover:text-foreground truncate no-underline"
                >
                  {crumb.label}
                </a>
              ) : (
                <span aria-current="page" className="text-muted-foreground truncate">
                  {crumb.label}
                </span>
              )}
            </Fragment>
          ))}
      </nav>
      <div className="ml-auto flex flex-wrap items-center gap-x-2 gap-y-2 sm:gap-x-5">
        <span className="max-sm:hidden">
          <OnlineStatus />
        </span>
        {!session && (
          <Link
            to="/login"
            search={{ next: href }}
            className="text-foreground flex h-11 items-center px-1 text-sm no-underline"
          >
            Sign in
          </Link>
        )}
        <Button asChild variant="outline" size={isMobile ? "icon" : "default"}>
          <Link to="/new" className="no-underline" aria-label={isMobile ? "New snippet" : undefined}>
            <Plus />
            {!isMobile && "New"}
          </Link>
        </Button>
        {/* Signed in on mobile, the theme switch lives in the account menu (PRD G-10). */}
        {!(isMobile && session) && <ThemeToggle />}
        {session && (
          <Suspense fallback={<span className="flex h-11 items-center px-2">@{session.user.username}</span>}>
            <UserMenu session={session} compact={isMobile} />
          </Suspense>
        )}
      </div>
    </header>
  );
}
