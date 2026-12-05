import { useNavigate, useSearch } from "@tanstack/react-router";
import { useRef } from "react";
import { type PageSize, type SortKey, useSnippetList } from "@/features/snippets";

/** The routes that show a snippet list and share its search params (`listSearchOptions`). */
export type ListRouteId = "/" | "/u/$username";

/**
 * A list route's state: its search params, the list they select, and the changes a reader can make.
 * Changing the order or the page size starts again at page 1.
 */
export function useListRoute(from: ListRouteId, username?: string) {
  const { sort, reverse, page, size } = useSearch({ from });
  const navigate = useNavigate({ from });
  const list = useSnippetList({ username, sort, reverse, page, pageSize: size });
  const headingRef = useRef<HTMLHeadingElement>(null);

  return {
    from,
    sort,
    reverse,
    page,
    size,
    list,
    headingRef,
    setOrder: (next: { sort: SortKey; reverse: boolean }) => void navigate({ search: { ...next, size } }),
    setSize: (next: PageSize) => void navigate({ search: (prev) => ({ ...prev, size: next, page: 1 }) }),
    /** Moves to a page and focuses the heading, so keyboard and screen-reader users start at the top. */
    setPage: (next: number) => {
      void navigate({ search: (prev) => ({ ...prev, page: next }) });
      window.scrollTo({ top: 0 });
      headingRef.current?.focus();
    },
  };
}

export type ListRoute = ReturnType<typeof useListRoute>;
