import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  PageSizeControl,
  type SnippetSummary,
  SnippetTimeline,
  SortControls,
  TimelineSkeleton,
} from "@/features/snippets";
import { Pagination } from "@/shared/components/pagination";
import { RailLayout } from "@/shared/components/rail-layout";
import { EmptyState, ErrorState } from "@/shared/components/state";
import { useIsDesktop, useIsMobile } from "@/shared/hooks/use-media-query";
import { formatQuantity } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import type { ListRoute } from "./use-list-route";

interface SnippetListViewProps {
  route: ListRoute;
  /** The heading row; its `h1` takes `route.headingRef` and `tabIndex={-1}`. */
  header: ReactNode;
  /** Shown when the first page is empty. */
  empty: ReactNode;
  /** Builds the rail around the sort controls (null below 1024 px, where they sit under the header). */
  rail?: (sortControls: ReactNode) => ReactNode;
  /** Row actions; call `removed` after a row is deleted. */
  renderActions?: (snippet: SnippetSummary, row: { removed: () => void }) => ReactNode;
}

/** A snippet list page (PRD D-2, D-4, D-10, D-11): controls, list states, timeline and pagination. */
export function SnippetListView({
  route,
  header,
  empty,
  rail = (c) => c,
  renderActions,
}: SnippetListViewProps) {
  const { sort, reverse, page, size, list } = route;
  const isMobile = useIsMobile();
  const isDesktop = useIsDesktop();
  const grouped = sort === "date";

  const order = { sort, reverse, onChange: route.setOrder };
  const controls = (
    <div>
      <SortControls {...order} />
      <PageSizeControl value={size} onChange={route.setSize} />
    </div>
  );

  // Deleting the last row of a later page would leave that page empty (PRD D-10).
  const removed = () => {
    if (list.data?.items.length === 1 && page > 1) route.setPage(page - 1);
  };

  return (
    <RailLayout
      rail={rail(isDesktop ? controls : null)}
      railLabel="Sort and insights"
      railClassName="px-6 py-7 lg:w-[340px]"
      mainClassName="pt-10"
    >
      <div className="max-w-[1000px]">
        {header}
        {/* On narrow screens the rail moves below the list, so the sort controls sit here (PRD D-14). */}
        {!isDesktop && (
          <div className="mt-6">{isMobile ? <SortControls variant="chips" {...order} /> : controls}</div>
        )}

        {list.isPending && <TimelineSkeleton />}
        {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}
        {list.data && list.data.items.length === 0 && page > 1 && (
          <EmptyState
            title="No snippets on this page"
            actions={
              <Button asChild variant="outline">
                <Link from={route.from} to="." search={(prev) => ({ ...prev, page: 1 })}>
                  Go to page 1
                </Link>
              </Button>
            }
          >
            There {list.data.pageCount === 1 ? "is" : "are"} {formatQuantity(list.data.pageCount, "page")}.
            Snippets may have expired since this link was made.
          </EmptyState>
        )}
        {list.data && list.data.items.length === 0 && page <= 1 && empty}
        {list.data && list.data.items.length > 0 && (
          <div
            aria-busy={list.isPlaceholderData}
            className={list.isPlaceholderData ? "opacity-60" : undefined}
          >
            <SnippetTimeline
              items={list.data.items}
              grouped={grouped}
              renderActions={renderActions && ((snippet) => renderActions(snippet, { removed }))}
            />
            <Pagination
              page={page}
              pageCount={list.data.pageCount}
              onPageChange={route.setPage}
              labels={grouped && !reverse ? ["Newer", "Older"] : undefined}
              className="mt-10 pl-14 sm:pl-24"
            />
          </div>
        )}
      </div>
    </RailLayout>
  );
}
