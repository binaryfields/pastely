import { useParams, useSearchParams } from "react-router-dom";
import { SnippetList } from "@/components/snippet/SnippetList";
import { SnippetSortSelect } from "@/components/snippet/SnippetSortSelect";
import { useSnippetsByUsername } from "@/hooks/useSnippets";
import type { SortBy, SortOrder } from "@/api/types";

export function UserSnippetsPage() {
  const { username } = useParams<{ username: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;
  const sortBy = (searchParams.get("sort_by") as SortBy) || "created_at";
  const sortOrder = (searchParams.get("sort_order") as SortOrder) || "desc";
  const { data, isLoading, error } = useSnippetsByUsername(
    username ?? "",
    page,
    10,
    sortBy,
    sortOrder,
  );

  const handleSortChange = (newSortBy: SortBy, newSortOrder: SortOrder) => {
    setSearchParams({ sort_by: newSortBy, sort_order: newSortOrder, page: "1" });
  };

  const handlePageChange = (newPage: number) => {
    setSearchParams((prev) => {
      prev.set("page", String(newPage));
      return prev;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{username}'s Snippets</h1>
        <SnippetSortSelect
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
        />
      </div>

      <SnippetList
        snippets={data?.items}
        isLoading={isLoading}
        error={error}
        page={page}
        totalCount={data?.total_count}
        pageSize={data?.page_size}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
