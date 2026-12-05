import { keepPreviousData, queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isApiError } from "@/shared/api/errors";
import * as api from "./api";
import { takeInitialSnippet, wasSeeded } from "./initial-data";
import { snippetKeys } from "./keys";
import type { ListQuery } from "./list-params";
import type { SnippetPage } from "./model";

/** The reads: each query's key, fetcher and cache policy, defined once. */
export const snippetQueries = {
  list: (query: ListQuery) =>
    queryOptions({
      queryKey: snippetKeys.list(query),
      queryFn: ({ signal }) => api.listSnippets(query, signal),
      staleTime: 30_000,
      placeholderData: keepPreviousData,
    }),

  /**
   * Snippet detail. Every fetch counts a view on the server (PRD §4.5 #3), so the query is never
   * refetched automatically and never prefetched (D-9).
   */
  detail: (id: string) =>
    queryOptions({
      queryKey: snippetKeys.detail(id),
      queryFn: ({ signal }) => api.getSnippet(id, signal),
      // A shared link's HTML carries the snippet; using it is this visit's one view (PRD R-15).
      initialData: () => takeInitialSnippet(id),
      staleTime: Number.POSITIVE_INFINITY,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      refetchOnMount: false,
      retry: (failureCount, error) => !isApiError(error) || (error.kind === "network" && failureCount < 2),
    }),

  /**
   * The reader's like state, without counting a view. It is merged into the cached snippet, which
   * the like toggle reads (PRD R-15).
   */
  likeState: (id: string) =>
    queryOptions({
      queryKey: snippetKeys.likeState(id),
      queryFn: async ({ signal, client }) => {
        const state = await api.getLikeState(id, signal);
        client.setQueryData(snippetQueries.detail(id).queryKey, (current) =>
          current ? { ...current, liked: state.liked, likes: state.likes } : current,
        );
        return state;
      },
      staleTime: Number.POSITIVE_INFINITY,
    }),

  /** The insights rail (PRD D-14): one list request of the newest 100 snippets, counted on the client. */
  insights: () =>
    queryOptions({
      queryKey: snippetKeys.insights(),
      queryFn: async ({ signal }): Promise<Insights> => {
        const page = await api.listSnippets({ sort: "date", reverse: false, page: 1, pageSize: 100 }, signal);
        return summarize(page);
      },
      staleTime: 5 * 60_000,
    }),
};

export function useSnippetList(query: ListQuery) {
  return useQuery(snippetQueries.list(query));
}

export function useSnippet(id: string) {
  return useQuery(snippetQueries.detail(id));
}

/**
 * For signed-in readers of a seeded snippet: the embedded data is anonymous (liked false), so load
 * the real like state. The like toggle stays disabled until this settles, because toggling from an
 * unknown state could remove an existing like.
 */
export function useSeededLikeState(id: string, signedIn: boolean) {
  return useQuery({ ...snippetQueries.likeState(id), enabled: signedIn && wasSeeded(id) });
}

export function useInsights() {
  return useQuery(snippetQueries.insights());
}

export interface Insights {
  sampleSize: number;
  languages: { language: string; count: number }[];
  authors: { username: string; count: number }[];
}

export function summarize(page: SnippetPage): Insights {
  const languages = new Map<string, number>();
  const authors = new Map<string, number>();
  for (const item of page.items) {
    const language = item.language.trim().toLowerCase() || "plaintext";
    languages.set(language, (languages.get(language) ?? 0) + 1);
    authors.set(item.username, (authors.get(item.username) ?? 0) + 1);
  }
  const byCount = <K>(a: [K, number], b: [K, number]) => b[1] - a[1];
  const sortedLanguages = [...languages.entries()].sort(byCount);
  const top = sortedLanguages.slice(0, 6).map(([language, count]) => ({ language, count }));
  const rest = sortedLanguages.slice(6).reduce((sum, [, count]) => sum + count, 0);
  if (rest > 0) top.push({ language: "other", count: rest });
  return {
    sampleSize: page.items.length,
    languages: top,
    authors: [...authors.entries()]
      .sort(byCount)
      .slice(0, 5)
      .map(([username, count]) => ({ username, count })),
  };
}

export function useCreateSnippet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createSnippet,
    onSuccess: (snippet) => {
      // Seed the cache so the author's first look does not count a view (PRD C-6).
      queryClient.setQueryData(snippetQueries.detail(snippet.id).queryKey, snippet);
      void queryClient.invalidateQueries({ queryKey: snippetKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: snippetKeys.insights() });
    },
  });
}

export function useDeleteSnippet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      try {
        await api.deleteSnippet(id);
        return { alreadyGone: false };
      } catch (error) {
        // Already deleted elsewhere or expired: the outcome the user wanted (PRD R-7a).
        if (isApiError(error, "notFound")) return { alreadyGone: true };
        throw error;
      }
    },
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: snippetKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: snippetKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: snippetKeys.insights() });
    },
  });
}

/** Optimistic like toggle with reconciliation and rollback (PRD §7.5). Never retried. */
export function useToggleLike(id: string) {
  const queryClient = useQueryClient();
  const key = snippetQueries.detail(id).queryKey;
  return useMutation({
    mutationFn: () => api.toggleLike(id),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key);
      if (previous) {
        queryClient.setQueryData(key, {
          ...previous,
          liked: !previous.liked,
          likes: previous.likes + (previous.liked ? -1 : 1),
        });
      }
      return { previous };
    },
    onSuccess: (liked) => {
      const optimistic = queryClient.getQueryData(key);
      if (optimistic && optimistic.liked !== liked) {
        queryClient.setQueryData(key, {
          ...optimistic,
          liked,
          likes: optimistic.likes + (liked ? 1 : -1),
        });
      }
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
  });
}
