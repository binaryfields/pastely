import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useRef } from "react";
import {
  DEFAULT_PAGE_SIZE,
  ExploreRail,
  PageSizeControl,
  Pagination,
  SnippetTimeline,
  SortControls,
  type SortKey,
  useSnippetList,
} from "@/features/snippets";
import { useBreadcrumbs } from "@/shared/hooks/use-breadcrumbs";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";
import { useIsDesktop, useIsMobile } from "@/shared/hooks/use-media-query";
import { formatCount } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { EmptyState, ErrorState } from "@/shared/ui/state";
import { ListLayout } from "./list-layout";
import { ListSkeleton } from "./list-states";

function Logo() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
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

export function ExplorePage() {
  const search = useSearch({ from: "/" });
  const navigate = useNavigate({ from: "/" });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const sort: SortKey = search.sort ?? "date";
  const reverse = search.reverse ?? false;
  const page = search.page ?? 1;
  const list = useSnippetList({ sort, reverse, page, pageSize: search.size ?? DEFAULT_PAGE_SIZE });

  useDocumentTitle("Explore");
  useBreadcrumbs([{ label: "explore" }]);

  const changeSort = (next: { sort: SortKey; reverse: boolean }) =>
    navigate({
      search: {
        size: search.size,
        sort: next.sort === "date" ? undefined : next.sort,
        reverse: next.reverse || undefined,
      },
    });

  const changePage = (next: number) => {
    void navigate({ search: (prev) => ({ ...prev, page: next > 1 ? next : undefined }) });
    window.scrollTo({ top: 0 });
    headingRef.current?.focus();
  };

  const isMobile = useIsMobile();
  const isDesktop = useIsDesktop();
  const chips = <SortControls variant="chips" sort={sort} reverse={reverse} onChange={changeSort} />;
  const controls = (
    <div>
      <SortControls sort={sort} reverse={reverse} onChange={changeSort} />
      <PageSizeControl
        value={search.size ?? DEFAULT_PAGE_SIZE}
        onChange={(size) =>
          void navigate({
            search: (prev) => ({ ...prev, size: size === 20 ? undefined : size, page: undefined }),
          })
        }
      />
    </div>
  );
  const grouped = sort === "date";

  return (
    <ListLayout rail={<ExploreRail sortControls={isDesktop ? controls : null} />}>
      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-[44px] leading-[52px] font-semibold tracking-[-0.03em] outline-none"
        >
          Explore
        </h1>
        {list.data && (
          <span className="text-muted-foreground font-mono">{formatCount(list.data.total)} snippets</span>
        )}
      </div>
      <p className="text-muted-foreground mt-2">
        {grouped && !reverse ? "Newest first, grouped by day." : "Public snippets from everyone."} Peek at a
        snippet without leaving the list.
      </p>
      {/* On narrow screens the rail moves below the list, so the sort controls repeat here (PRD D-14). */}
      {!isDesktop && <div className="mt-6">{isMobile ? chips : controls}</div>}

      {list.isPending && <ListSkeleton />}
      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}
      {list.data &&
        list.data.items.length === 0 &&
        (page > 1 ? (
          <EmptyState
            title="No snippets on this page"
            actions={
              <Button asChild variant="outline">
                <Link to="/" search={{ sort: search.sort, reverse: search.reverse, size: search.size }}>
                  Go to page 1
                </Link>
              </Button>
            }
          >
            There {list.data.pageCount === 1 ? "is 1 page" : `are ${list.data.pageCount} pages`}. Snippets may
            have expired since this link was made.
          </EmptyState>
        ) : (
          <EmptyState
            icon={<Logo />}
            title="Nothing here yet"
            actions={
              <Button asChild>
                <Link to="/new">Paste the first snippet</Link>
              </Button>
            }
          >
            Snippets show up here as people publish them.
          </EmptyState>
        ))}
      {list.data && list.data.items.length > 0 && (
        <div aria-busy={list.isPlaceholderData} className={list.isPlaceholderData ? "opacity-60" : undefined}>
          <SnippetTimeline items={list.data.items} grouped={grouped} />
          <Pagination
            page={page}
            pageCount={list.data.pageCount}
            onPageChange={changePage}
            newestFirst={grouped && !reverse}
          />
        </div>
      )}
    </ListLayout>
  );
}
