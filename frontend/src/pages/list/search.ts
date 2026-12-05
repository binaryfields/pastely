import { type SearchSchemaInput, stripSearchParams } from "@tanstack/react-router";
import {
  clampPage,
  DEFAULT_PAGE_SIZE,
  PAGE_SIZES,
  type PageSize,
  SORT_KEYS,
  type SortKey,
} from "@/features/snippets";

/** Validated list search params (PRD D-4, D-11), with every default filled in. */
export interface ListSearch {
  sort: SortKey;
  reverse: boolean;
  page: number;
  size: PageSize;
}

export const LIST_SEARCH_DEFAULTS: ListSearch = {
  sort: "date",
  reverse: false,
  page: 1,
  size: DEFAULT_PAGE_SIZE,
};

/**
 * Parses untrusted search params. Links and navigations may omit any key (`SearchSchemaInput`);
 * pages always read complete values.
 */
export function parseListSearch(input: Partial<ListSearch> & SearchSchemaInput): ListSearch {
  const search = input as Record<string, unknown>;
  const sort = SORT_KEYS.find((key) => key === search.sort) ?? LIST_SEARCH_DEFAULTS.sort;
  const reverse =
    search.reverse === true || search.reverse === "true" || search.reverse === 1 || search.reverse === "1";
  const size = PAGE_SIZES.find((value) => value === Number(search.size)) ?? LIST_SEARCH_DEFAULTS.size;
  return { sort, reverse, page: clampPage(Number(search.page ?? 1)), size };
}

/** The route options for a list page: parse with defaults, and keep defaults out of the URL. */
export const listSearchOptions = {
  validateSearch: parseListSearch,
  search: { middlewares: [stripSearchParams<ListSearch>(LIST_SEARCH_DEFAULTS)] },
};
