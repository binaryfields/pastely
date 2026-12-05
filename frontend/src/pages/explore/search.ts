import { clampPage, PAGE_SIZES, type PageSize, SORT_KEYS, type SortKey } from "@/features/snippets";

/** Validated list search params (PRD D-4). Defaults are omitted so URLs stay clean. */
export interface ListSearch {
  sort?: SortKey;
  reverse?: boolean;
  page?: number;
  /** Page size other than the default 20 (PRD D-11). */
  size?: Exclude<PageSize, 20>;
}

export function parseListSearch(search: Record<string, unknown>): ListSearch {
  const result: ListSearch = {};
  if (
    typeof search.sort === "string" &&
    (SORT_KEYS as readonly string[]).includes(search.sort) &&
    search.sort !== "date"
  ) {
    result.sort = search.sort as SortKey;
  }
  if (
    search.reverse === true ||
    search.reverse === "true" ||
    search.reverse === 1 ||
    search.reverse === "1"
  ) {
    result.reverse = true;
  }
  const page = clampPage(Number(search.page ?? 1));
  if (page > 1) result.page = page;
  const size = Number(search.size);
  if (size !== 20 && (PAGE_SIZES as readonly number[]).includes(size))
    result.size = size as Exclude<PageSize, 20>;
  return result;
}
