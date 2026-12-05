import { z } from "zod/mini";

/** Snippet wire format (PRD §4.2). Parsed here so contract drift fails loudly at the edge. */
export const snippetWireSchema = z.object({
  id: z.string(),
  username: z.string(),
  title: z.string(),
  content: z.string(),
  language: z.string(),
  size: z.number(),
  views: z.number(),
  likes: z.number(),
  liked: z.boolean(),
  created_at: z.string(),
});

export const snippetPageWireSchema = z.object({
  items: z.nullable(z.array(snippetWireSchema)),
  total_count: z.number(),
  page: z.number(),
  page_size: z.number(),
});

export const likeWireSchema = z.object({ liked: z.boolean() });

export const likeStateWireSchema = z.object({ liked: z.boolean(), likes: z.number() });

export type SnippetWire = z.infer<typeof snippetWireSchema>;
export type SnippetPageWire = z.infer<typeof snippetPageWireSchema>;

/** Request body for POST /v1/snippets. `expires_at` is a number of days, despite its name. */
export interface CreateSnippetWire {
  title: string;
  content: string;
  expires_at: number;
  language: string;
}
