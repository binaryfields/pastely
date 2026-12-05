import { apiRequest } from "@/shared/api/client";
import { type ListQuery, toApiParams } from "./list-params";
import { type SnippetDetail, type SnippetPage, toSnippetDetail, toSnippetPage } from "./model";
import {
  type CreateSnippetWire,
  likeStateWireSchema,
  likeWireSchema,
  snippetPageWireSchema,
  snippetWireSchema,
} from "./wire";

export async function listSnippets(query: ListQuery, signal?: AbortSignal): Promise<SnippetPage> {
  const params = toApiParams(query);
  const path = query.username
    ? `/v1/users/${encodeURIComponent(query.username)}/snippets?${params}`
    : `/v1/snippets?${params}`;
  const data = await apiRequest(path, { signal });
  return toSnippetPage(snippetPageWireSchema.parse(data));
}

/** Counts a view on the server. Call only through useSnippet (PRD D-9). */
export async function getSnippet(id: string, signal?: AbortSignal): Promise<SnippetDetail> {
  const data = await apiRequest(`/v1/snippets/${encodeURIComponent(id)}`, { signal });
  return toSnippetDetail(snippetWireSchema.parse(data));
}

export interface CreateSnippetInput {
  title: string;
  content: string;
  language: string;
  expiresInDays: number;
}

export async function createSnippet(input: CreateSnippetInput): Promise<SnippetDetail> {
  const body: CreateSnippetWire = {
    title: input.title,
    content: input.content,
    language: input.language,
    expires_at: input.expiresInDays,
  };
  const data = await apiRequest("/v1/snippets", { method: "POST", body, auth: "required" });
  return toSnippetDetail(snippetWireSchema.parse(data));
}

export async function deleteSnippet(id: string): Promise<void> {
  await apiRequest(`/v1/snippets/${encodeURIComponent(id)}`, { method: "DELETE", auth: "required" });
}

export async function toggleLike(id: string): Promise<boolean> {
  const data = await apiRequest(`/v1/snippets/${encodeURIComponent(id)}/like`, {
    method: "POST",
    auth: "required",
  });
  return likeWireSchema.parse(data).liked;
}

/** The caller's like and the like count, without counting a view (PRD B-28). */
export async function getLikeState(
  id: string,
  signal?: AbortSignal,
): Promise<{ liked: boolean; likes: number }> {
  const data = await apiRequest(`/v1/snippets/${encodeURIComponent(id)}/like`, { signal });
  return likeStateWireSchema.parse(data);
}
