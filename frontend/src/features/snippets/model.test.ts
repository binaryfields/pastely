import { describe, expect, it } from "vitest";
import { snippetWire } from "@/test/factories";
import { toSnippetPage } from "./model";
import { snippetPageWireSchema } from "./wire";

describe("snippet model", () => {
  it("maps a page and drops like data from list items", () => {
    const page = toSnippetPage(
      snippetPageWireSchema.parse({ items: [snippetWire()], total_count: 41, page: 2, page_size: 20 }),
    );
    expect(page.pageCount).toBe(3);
    expect(page.items[0]).not.toHaveProperty("likes");
    expect(page.items[0]?.createdAt).toBeInstanceOf(Date);
  });
});
