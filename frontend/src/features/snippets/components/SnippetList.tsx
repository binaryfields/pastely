import type { ReactNode } from "react";
import { SnippetGrid } from "./SnippetGrid";
import { SnippetSortSelect } from "./SnippetSortSelect";
import { Pagination } from "@/shared/ui/pagination";
import type { SnippetListResponse } from "../api";
import type { SnippetListControls } from "../useSnippetListControls";

interface SnippetListProps {
  title: ReactNode;
  description?: ReactNode;
  data?: SnippetListResponse;
  isLoading: boolean;
  error: Error | null;
  controls: SnippetListControls;
}

export function SnippetList({
  title,
  description,
  data,
  isLoading,
  error,
  controls,
}: SnippetListProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          {description && <p className="text-muted-foreground">{description}</p>}
        </div>
        <SnippetSortSelect
          sortBy={controls.sortBy}
          sortOrder={controls.sortOrder}
          onSortChange={controls.setSort}
        />
      </div>

      <SnippetGrid snippets={data?.items} isLoading={isLoading} error={error} />

      <Pagination
        page={controls.page}
        totalCount={data?.total_count ?? 0}
        pageSize={data?.page_size ?? 10}
        onPageChange={controls.setPage}
      />
    </div>
  );
}
