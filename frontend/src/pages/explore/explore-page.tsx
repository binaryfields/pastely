import { Link } from "@tanstack/react-router";
import { ExploreRail } from "@/features/snippets";
import { Logo } from "@/shared/components/logo";
import { EmptyState } from "@/shared/components/state";
import { useBreadcrumbs } from "@/shared/hooks/use-breadcrumbs";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";
import { formatQuantity } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { SnippetListView } from "../list/snippet-list-view";
import { useListRoute } from "../list/use-list-route";

/** / (PRD §5.2, §6.3). */
export function ExplorePage() {
  const route = useListRoute("/");
  const total = route.list.data?.total;
  const newestFirst = route.sort === "date" && !route.reverse;

  useDocumentTitle("Explore");
  useBreadcrumbs([{ label: "explore" }]);

  return (
    <SnippetListView
      route={route}
      rail={(sortControls) => <ExploreRail sortControls={sortControls} />}
      header={
        <>
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
            <h1
              ref={route.headingRef}
              tabIndex={-1}
              className="text-[44px] leading-[52px] font-semibold tracking-[-0.03em] outline-none"
            >
              Explore
            </h1>
            {total !== undefined && (
              <span className="text-muted-foreground font-mono">{formatQuantity(total, "snippet")}</span>
            )}
          </div>
          <p className="text-muted-foreground mt-2">
            {newestFirst ? "Newest first, grouped by day." : "Public snippets from everyone."} Peek at a
            snippet without leaving the list.
          </p>
        </>
      }
      empty={
        <EmptyState
          icon={<Logo strokeWidth="1.8" />}
          title="Nothing here yet"
          actions={
            <Button asChild>
              <Link to="/new">Paste the first snippet</Link>
            </Button>
          }
        >
          Snippets show up here as people publish them.
        </EmptyState>
      }
    />
  );
}
