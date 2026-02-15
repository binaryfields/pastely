import type { ReactNode } from "react";
import { SnippetList } from "./SnippetList";
import { SnippetSortSelect } from "./SnippetSortSelect";
import type { SnippetListResponse } from "../api";
import type { SnippetListControls } from "../useSnippetListParams";

interface SnippetListViewProps {
  title: ReactNode;
  description?: ReactNode;
  data?: SnippetListResponse;
  isLoading: boolean;
  error: Error | null;
  controls: SnippetListControls;
}

export function SnippetListView({
  title,
  description,
  data,
  isLoading,
  error,
  controls,
}: SnippetListViewProps) {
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

      <SnippetList
        snippets={data?.items}
        isLoading={isLoading}
        error={error}
        page={controls.page}
        totalCount={data?.total_count}
        pageSize={data?.page_size}
        onPageChange={controls.setPage}
      />
    </div>
  );
}
