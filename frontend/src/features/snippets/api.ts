import { apiClient } from "@/shared/api/client";

// The list endpoint truncates snippet content to this many bytes;
// full content only comes from the detail endpoint.
export const SNIPPET_PREVIEW_MAX_BYTES = 256;

export interface Snippet {
  id: string;
  title: string;
  content: string;
  language: string;
  username: string;
  created_at: string;
  size: number;
  views: number;
  likes: number;
  liked: boolean;
}

export interface SnippetListResponse {
  items: Snippet[];
  total_count: number;
  page: number;
  page_size: number;
}

export type SortBy = "created_at" | "views" | "title";
export type SortOrder = "asc" | "desc";

export interface CreateSnippetRequest {
  title: string;
  content: string;
  language?: string;
  // Number of days until expiry (1-365), not a timestamp.
  expires_at: number;
}

export interface SnippetListParams {
  page?: number;
  pageSize?: number;
  sortBy?: SortBy;
  sortOrder?: SortOrder;
}

function buildListQuery({
  page = 1,
  pageSize = 10,
  sortBy = "created_at",
  sortOrder = "desc",
}: SnippetListParams): string {
  return new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
    sort_by: sortBy,
    sort_order: sortOrder,
  }).toString();
}

export async function getSnippets(
  params: SnippetListParams = {},
): Promise<SnippetListResponse> {
  return apiClient.get<SnippetListResponse>(
    `/snippets?${buildListQuery(params)}`,
  );
}

export async function getSnippet(id: string): Promise<Snippet> {
  return apiClient.get<Snippet>(`/snippets/${id}`, { auth: true });
}

export async function toggleLike(id: string): Promise<{ liked: boolean }> {
  return apiClient.post<{ liked: boolean }>(`/snippets/${id}/like`, undefined, {
    auth: true,
  });
}

export async function getSnippetsByUsername(
  username: string,
  params: SnippetListParams = {},
): Promise<SnippetListResponse> {
  return apiClient.get<SnippetListResponse>(
    `/users/${encodeURIComponent(username)}/snippets?${buildListQuery(params)}`,
  );
}

export async function createSnippet(
  data: CreateSnippetRequest,
): Promise<Snippet> {
  return apiClient.post<Snippet>("/snippets", data, { auth: true });
}

export async function deleteSnippet(id: string): Promise<void> {
  return apiClient.delete<void>(`/snippets/${id}`, { auth: true });
}
