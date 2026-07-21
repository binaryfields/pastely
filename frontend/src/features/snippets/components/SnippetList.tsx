import type { ReactNode } from "react";
import { SnippetGrid } from "./SnippetGrid";
import { SnippetSortSelect } from "./SnippetSortSelect";
import { Pagination } from "@/shared/ui/pagination";
import type { SnippetListResponse } from "../api";
import type { SnippetListControls } from "../useSnippetListControls";

interface SnippetListProps {
  title?: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  /** Custom header (e.g. a profile banner) rendered above a sort toolbar. */
  header?: ReactNode;
  data?: SnippetListResponse;
  isLoading: boolean;
  error: Error | null;
  controls: SnippetListControls;
  emptyTitle?: string;
  emptyHint?: string;
}

export function SnippetList({
  title,
  description,
  eyebrow,
  header,
  data,
  isLoading,
  error,
  controls,
  emptyTitle,
  emptyHint,
}: SnippetListProps) {
  const count = data?.total_count;

  const sort = (
    <SnippetSortSelect
      sortBy={controls.sortBy}
      sortOrder={controls.sortOrder}
      onSortChange={controls.setSort}
    />
  );

  return (
    <div className="space-y-6">
      {header ? (
        <div className="flex flex-wrap items-center justify-between gap-4">
          {header}
          {count !== undefined && count > 0 && sort}
        </div>
      ) : (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            {eyebrow && (
              <p className="font-mono text-xs tracking-wide text-muted-foreground uppercase">
                {eyebrow}
              </p>
            )}
            <h1 className="font-display text-2xl font-bold tracking-tight">
              {title}
            </h1>
            {description && (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {count !== undefined && count > 0 && (
              <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
                {count.toLocaleString()} total
              </span>
            )}
            {sort}
          </div>
        </div>
      )}

      <SnippetGrid
        snippets={data?.items}
        isLoading={isLoading}
        error={error}
        emptyTitle={emptyTitle}
        emptyHint={emptyHint}
      />

      <Pagination
        page={controls.page}
        totalCount={data?.total_count ?? 0}
        pageSize={data?.page_size ?? 10}
        onPageChange={controls.setPage}
      />
    </div>
  );
}
