/**
 * Sort pills plus the Reverse order switch (PRD D-2) map onto the API's sort_by and sort_order.
 * The switch flips each sort's natural order, which covers all six orders the API supports.
 */
export type SortKey = "date" | "views" | "title";

export const SORT_KEYS: readonly SortKey[] = ["date", "views", "title"];

export const SORT_LABELS: Record<SortKey, string> = {
  date: "Newest",
  views: "Most viewed",
  title: "A–Z",
};

const SORT_BY: Record<SortKey, "created_at" | "views" | "title"> = {
  date: "created_at",
  views: "views",
  title: "title",
};

const NATURAL_ORDER: Record<SortKey, "asc" | "desc"> = {
  date: "desc",
  views: "desc",
  title: "asc",
};

export const MAX_PAGE = 1_000_000;
export const DEFAULT_PAGE_SIZE = 20;

/** Page sizes offered by the selector (PRD D-11); the API allows up to 100. */
export const PAGE_SIZES = [20, 50, 100] as const;
export type PageSize = (typeof PAGE_SIZES)[number];

export interface ListQuery {
  username?: string;
  sort: SortKey;
  reverse: boolean;
  page: number;
  pageSize: number;
}

export function toApiParams(query: ListQuery): URLSearchParams {
  const natural = NATURAL_ORDER[query.sort];
  const order = query.reverse ? (natural === "asc" ? "desc" : "asc") : natural;
  return new URLSearchParams({
    page: String(clampPage(query.page)),
    page_size: String(query.pageSize),
    sort_by: SORT_BY[query.sort],
    sort_order: order,
  });
}

/** The API's offset overflows int32 for huge pages (PRD §4.4), so the client clamps first. */
export function clampPage(page: number): number {
  if (!Number.isFinite(page)) return 1;
  return Math.min(MAX_PAGE, Math.max(1, Math.trunc(page)));
}

/** Label for the reversed order, used by the switch's description. */
export function reversedLabel(sort: SortKey): string {
  return { date: "Oldest first", views: "Least viewed first", title: "Z–A" }[sort];
}
