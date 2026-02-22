import { useSearchParams } from "react-router-dom";
import type { SortBy, SortOrder } from "./api";

const SORT_BY_VALUES: SortBy[] = ["created_at", "views", "title"];
const SORT_ORDER_VALUES: SortOrder[] = ["asc", "desc"];

function parseSortBy(value: string | null): SortBy {
  return SORT_BY_VALUES.includes(value as SortBy)
    ? (value as SortBy)
    : "created_at";
}

function parseSortOrder(value: string | null): SortOrder {
  return SORT_ORDER_VALUES.includes(value as SortOrder)
    ? (value as SortOrder)
    : "desc";
}

export interface SnippetListControls {
  page: number;
  sortBy: SortBy;
  sortOrder: SortOrder;
  setSort: (sortBy: SortBy, sortOrder: SortOrder) => void;
  setPage: (page: number) => void;
}

export function useSnippetListControls(): SnippetListControls {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get("page")) || 1;
  const sortBy = parseSortBy(searchParams.get("sort_by"));
  const sortOrder = parseSortOrder(searchParams.get("sort_order"));

  const setSort = (newSortBy: SortBy, newSortOrder: SortOrder) => {
    setSearchParams({
      sort_by: newSortBy,
      sort_order: newSortOrder,
      page: "1",
    });
  };

  const setPage = (newPage: number) => {
    setSearchParams((prev) => {
      prev.set("page", String(newPage));
      return prev;
    });
  };

  return { page, sortBy, sortOrder, setSort, setPage };
}
