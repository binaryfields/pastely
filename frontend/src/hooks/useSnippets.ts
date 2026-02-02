import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createSnippet,
  deleteSnippet,
  getSnippet,
  getSnippets,
  getSnippetsByUsername,
  toggleLike,
} from "@/api/snippets";
import type { CreateSnippetRequest, SortBy, SortOrder } from "@/api/types";

export function useSnippets(page = 1, pageSize = 10, sortBy: SortBy = "created_at", sortOrder: SortOrder = "desc") {
  return useQuery({
    queryKey: ["snippets", page, pageSize, sortBy, sortOrder],
    queryFn: () => getSnippets(page, pageSize, sortBy, sortOrder),
  });
}

export function useSnippet(id: string) {
  return useQuery({
    queryKey: ["snippet", id],
    queryFn: () => getSnippet(id),
    enabled: !!id,
  });
}

export function useSnippetsByUsername(username: string, page = 1, pageSize = 10, sortBy: SortBy = "created_at", sortOrder: SortOrder = "desc") {
  return useQuery({
    queryKey: ["snippets", "user", username, page, pageSize, sortBy, sortOrder],
    queryFn: () => getSnippetsByUsername(username, page, pageSize, sortBy, sortOrder),
    enabled: !!username,
  });
}

export function useCreateSnippet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateSnippetRequest) => createSnippet(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["snippets"] });
    },
  });
}

export function useDeleteSnippet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteSnippet(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["snippets"] });
    },
  });
}

export function useToggleLike() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => toggleLike(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["snippet", id] });
    },
  });
}
