import { describe, expect, it } from "vitest";
import { createSnippetSchema } from "./schemas";

describe("create rules", () => {
  it("counts titles in code points and rejects blank content", () => {
    const base = { language: "plaintext", expiresInDays: 7, content: "x" };
    expect(createSnippetSchema.safeParse({ ...base, title: "😀".repeat(100) }).success).toBe(true);
    expect(createSnippetSchema.safeParse({ ...base, title: "😀".repeat(101) }).success).toBe(false);
    expect(createSnippetSchema.safeParse({ ...base, title: "t", content: "  \n " }).success).toBe(false);
    expect(createSnippetSchema.safeParse({ ...base, title: "t", expiresInDays: 0 }).success).toBe(false);
  });
});
