import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createSnippet,
  deleteSnippet,
  getSnippet,
  getSnippets,
  getSnippetsByUsername,
  toggleLike,
  type CreateSnippetRequest,
  type Snippet,
  type SnippetListParams,
} from "./api";

export function useSnippets(params: SnippetListParams = {}) {
  return useQuery({
    queryKey: ["snippets", "list", params],
    queryFn: () => getSnippets(params),
    placeholderData: keepPreviousData,
  });
}

export function useSnippet(id: string) {
  return useQuery({
    queryKey: ["snippet", id],
    queryFn: () => getSnippet(id),
    enabled: !!id,
  });
}

export function useSnippetsByUsername(
  username: string,
  params: SnippetListParams = {},
) {
  return useQuery({
    queryKey: ["snippets", "user", username, params],
    queryFn: () => getSnippetsByUsername(username, params),
    enabled: !!username,
    placeholderData: keepPreviousData,
  });
}

export function useCreateSnippet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateSnippetRequest) => createSnippet(data),
    onSuccess: (snippet) => {
      queryClient.invalidateQueries({ queryKey: ["snippets"] });
      // Seed the detail cache so navigating to the new snippet renders
      // without a refetch.
      queryClient.setQueryData(["snippet", snippet.id], snippet);
    },
    meta: {
      successMessage: "Snippet created",
      errorMessage: "Failed to create snippet",
    },
  });
}

export function useDeleteSnippet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteSnippet(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["snippets"] });
      // Drop the dead detail entry so back-navigation cannot render it.
      queryClient.removeQueries({ queryKey: ["snippet", id] });
    },
    meta: {
      successMessage: "Snippet deleted",
      errorMessage: "Failed to delete snippet",
    },
  });
}

export function useToggleLike() {
  const queryClient = useQueryClient();

  // List caches are left alone: the list endpoint never carries real
  // like data, so there is nothing coherent to update there.
  return useMutation({
    mutationFn: (id: string) => toggleLike(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["snippet", id] });
      const previous = queryClient.getQueryData<Snippet>(["snippet", id]);
      if (previous) {
        queryClient.setQueryData<Snippet>(["snippet", id], {
          ...previous,
          liked: !previous.liked,
          likes: previous.likes + (previous.liked ? -1 : 1),
        });
      }
      return { previous };
    },
    onError: (_error, id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["snippet", id], context.previous);
      }
    },
    onSettled: (_data, _error, id) => {
      queryClient.invalidateQueries({ queryKey: ["snippet", id] });
    },
    meta: {
      errorMessage: "Failed to update like",
    },
  });
}
