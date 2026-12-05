import type { SnippetPageWire, SnippetWire } from "./wire";

/** A list item. Lists carry only the first 256 characters and no like data (PRD D-7). */
export interface SnippetSummary {
  id: string;
  username: string;
  title: string;
  excerpt: string;
  language: string;
  size: number;
  views: number;
  createdAt: Date;
}

/** A full snippet from GET /v1/snippets/{id} or POST /v1/snippets. */
export interface SnippetDetail {
  id: string;
  username: string;
  title: string;
  content: string;
  language: string;
  size: number;
  /** The count before this visit's increment (PRD §4.5 #3). */
  views: number;
  likes: number;
  liked: boolean;
  createdAt: Date;
}

export interface SnippetPage {
  items: SnippetSummary[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

export function toSnippetSummary(wire: SnippetWire): SnippetSummary {
  return {
    id: wire.id,
    username: wire.username,
    title: wire.title,
    excerpt: wire.content,
    language: wire.language,
    size: wire.size,
    views: wire.views,
    createdAt: new Date(wire.created_at),
  };
}

export function toSnippetDetail(wire: SnippetWire): SnippetDetail {
  return {
    id: wire.id,
    username: wire.username,
    title: wire.title,
    content: wire.content,
    language: wire.language,
    size: wire.size,
    views: wire.views,
    likes: wire.likes,
    liked: wire.liked,
    createdAt: new Date(wire.created_at),
  };
}

export function toSnippetPage(wire: SnippetPageWire): SnippetPage {
  const pageSize = Math.max(1, wire.page_size);
  return {
    items: (wire.items ?? []).map(toSnippetSummary),
    total: wire.total_count,
    page: wire.page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(wire.total_count / pageSize)),
  };
}
