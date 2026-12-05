import type { ListQuery } from "./list-params";

/** Query keys, kept apart from the hooks so the app shell can import them cheaply. */
export const snippetKeys = {
  all: ["snippets"] as const,
  lists: () => [...snippetKeys.all, "list"] as const,
  list: (query: ListQuery) => [...snippetKeys.lists(), query] as const,
  details: () => [...snippetKeys.all, "detail"] as const,
  detail: (id: string) => [...snippetKeys.details(), id] as const,
  /** Under the detail key, so dropping a snippet's detail drops its like state too. */
  likeState: (id: string) => [...snippetKeys.detail(id), "like-state"] as const,
  insights: () => [...snippetKeys.all, "insights"] as const,
};
