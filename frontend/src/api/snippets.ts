import { apiClient } from "./client";
import type {
  CreateSnippetRequest,
  Snippet,
  SnippetListResponse,
  SortBy,
  SortOrder,
} from "./types";

export async function getSnippets(
  page = 1,
  pageSize = 10,
  sortBy: SortBy = "created_at",
  sortOrder: SortOrder = "desc",
): Promise<SnippetListResponse> {
  return apiClient.get<SnippetListResponse>(
    `/snippets?page=${page}&page_size=${pageSize}&sort_by=${sortBy}&sort_order=${sortOrder}`,
  );
}

export async function getSnippet(id: string): Promise<Snippet> {
  return apiClient.get<Snippet>(`/snippets/${id}`, true);
}

export async function toggleLike(id: string): Promise<{ liked: boolean }> {
  return apiClient.post<{ liked: boolean }>(`/snippets/${id}/like`, undefined, true);
}

export async function getSnippetsByUsername(
  username: string,
  page = 1,
  pageSize = 10,
  sortBy: SortBy = "created_at",
  sortOrder: SortOrder = "desc",
): Promise<SnippetListResponse> {
  return apiClient.get<SnippetListResponse>(
    `/users/${username}/snippets?page=${page}&page_size=${pageSize}&sort_by=${sortBy}&sort_order=${sortOrder}`,
  );
}

export async function createSnippet(
  data: CreateSnippetRequest,
): Promise<Snippet> {
  return apiClient.post<Snippet>("/snippets", data, true);
}

export async function deleteSnippet(id: string): Promise<void> {
  return apiClient.delete<void>(`/snippets/${id}`, true);
}
