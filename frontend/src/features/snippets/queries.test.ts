import { describe, expect, it } from "vitest";
import { snippetWire } from "@/test/factories";
import { toSnippetPage } from "./model";
import { summarize } from "./queries";
import { snippetPageWireSchema } from "./wire";

describe("insights", () => {
  it("summarizes the insights sample", () => {
    const items = ["typescript", "typescript", "go", "", "a", "b", "c", "d", "e"].map((language, i) =>
      snippetWire({ id: String(i), language, username: i < 3 ? "mira" : `u${i}` }),
    );
    const page = toSnippetPage(
      snippetPageWireSchema.parse({ items, total_count: 9, page: 1, page_size: 100 }),
    );
    const insights = summarize(page);
    expect(insights.languages[0]).toEqual({ language: "typescript", count: 2 });
    expect(insights.languages.at(-1)?.language).toBe("other");
    expect(insights.authors[0]).toEqual({ username: "mira", count: 3 });
  });
});
