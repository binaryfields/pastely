import { Link, useRouter } from "@tanstack/react-router";
import { Fragment } from "react";
import { useBreadcrumbTrail } from "@/shared/hooks/use-breadcrumbs";
import { OnlineStatus } from "./online-status";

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
  const crumbs = useBreadcrumbTrail();
  const router = useRouter();

  return (
    <header className="border-hairline-soft flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 sm:px-7">
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-x-4">
        <Link to="/" className="text-foreground flex items-center gap-2.5 text-lg font-semibold no-underline">
          <Logo />
          pastely
        </Link>
        {crumbs.map((crumb, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: crumbs are positional
          <Fragment key={`${crumb.label}-${index}`}>
            <span aria-hidden="true" className="text-xl text-[#3A3A3A]">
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
      <div className="ml-auto flex flex-wrap items-center gap-x-5 gap-y-2">
        <OnlineStatus />
      </div>
    </header>
  );
}
