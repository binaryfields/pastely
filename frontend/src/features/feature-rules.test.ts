import { describe, expect, it } from "vitest";
import { parseListSearch } from "@/pages/explore/search";
import { snippetWire } from "@/test/factories";
import { registerSchema } from "./auth/schemas";
import { toApiParams } from "./snippets/list-params";
import { toSnippetPage } from "./snippets/model";
import { summarize } from "./snippets/queries";
import { createSnippetSchema } from "./snippets/schemas";
import { snippetPageWireSchema } from "./snippets/wire";

describe("list params", () => {
  it.each([
    ["date", false, "created_at", "desc"],
    ["date", true, "created_at", "asc"],
    ["views", false, "views", "desc"],
    ["views", true, "views", "asc"],
    ["title", false, "title", "asc"],
    ["title", true, "title", "desc"],
  ] as const)("%s reverse=%s → %s %s", (sort, reverse, sortBy, order) => {
    const params = toApiParams({ sort, reverse, page: 1, pageSize: 20 });
    expect(params.get("sort_by")).toBe(sortBy);
    expect(params.get("sort_order")).toBe(order);
  });

  it("clamps pages so the server offset never overflows", () => {
    expect(toApiParams({ sort: "date", reverse: false, page: 99_999_999, pageSize: 20 }).get("page")).toBe(
      "1000000",
    );
  });

  it("validates search params and omits defaults", () => {
    expect(parseListSearch({ sort: "views", reverse: "true", page: "3" })).toEqual({
      sort: "views",
      reverse: true,
      page: 3,
    });
    expect(parseListSearch({ sort: "date", page: "1" })).toEqual({});
    expect(parseListSearch({ sort: "bogus", page: "-4", reverse: "nope" })).toEqual({});
    expect(parseListSearch({ page: "1e12" })).toEqual({ page: 1_000_000 });
    expect(parseListSearch({ size: "50" })).toEqual({ size: 50 });
    expect(parseListSearch({ size: "20" })).toEqual({});
    expect(parseListSearch({ size: "75" })).toEqual({});
  });
});

describe("form rules", () => {
  it("enforces the 72-byte password limit and code-point minimum", () => {
    const base = { email: "a@b.co", username: "mira" };
    expect(registerSchema.safeParse({ ...base, password: "a".repeat(72) }).success).toBe(true);
    expect(registerSchema.safeParse({ ...base, password: "a".repeat(73) }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "é".repeat(37) }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "😀😀😀😀😀😀😀" }).success).toBe(false);
  });

  it("limits email and username length", () => {
    const longEmail = `${"a".repeat(45)}@b.com`;
    expect(
      registerSchema.safeParse({ email: longEmail, username: "mira", password: "12345678" }).success,
    ).toBe(false);
    expect(registerSchema.safeParse({ email: "a@b.co", username: "ab", password: "12345678" }).success).toBe(
      false,
    );
  });

  it("counts titles in code points and rejects blank content", () => {
    const base = { language: "plaintext", expiresInDays: 7, content: "x" };
    expect(createSnippetSchema.safeParse({ ...base, title: "😀".repeat(100) }).success).toBe(true);
    expect(createSnippetSchema.safeParse({ ...base, title: "😀".repeat(101) }).success).toBe(false);
    expect(createSnippetSchema.safeParse({ ...base, title: "t", content: "  \n " }).success).toBe(false);
    expect(createSnippetSchema.safeParse({ ...base, title: "t", expiresInDays: 0 }).success).toBe(false);
  });
});

describe("snippet model", () => {
  it("maps a page and drops like data from list items", () => {
    const page = toSnippetPage(
      snippetPageWireSchema.parse({ items: [snippetWire()], total_count: 41, page: 2, page_size: 20 }),
    );
    expect(page.pageCount).toBe(3);
    expect(page.items[0]).not.toHaveProperty("likes");
    expect(page.items[0]?.createdAt).toBeInstanceOf(Date);
  });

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
