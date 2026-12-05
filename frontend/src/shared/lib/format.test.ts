import { describe, expect, it } from "vitest";
import { expiryDate, formatBytes, formatCompact, formatDate, formatQuantity, plural } from "./format";

describe("format", () => {
  it("formats sizes and counts", () => {
    expect(formatBytes(390)).toBe("390 B");
    expect(formatBytes(1434)).toBe("1.4 KB");
    expect(formatBytes(2048)).toBe("2 KB");
    expect(formatCompact(1204)).toBe("1,204");
    expect(formatCompact(12_410)).toBe("12.4k");
  });
});

describe("expiry (C-12)", () => {
  it("adds whole days to the creation time", () => {
    const created = new Date(2026, 11, 8, 9, 14);
    expect(formatDate(expiryDate(created, 7))).toBe("15 Dec 2026");
    expect(formatDate(expiryDate(created, 365))).toBe("8 Dec 2027");
  });
});

describe("plural", () => {
  it("uses the singular only for exactly one", () => {
    expect(formatQuantity(1, "snippet")).toBe("1 snippet");
    expect(formatQuantity(0, "snippet")).toBe("0 snippets");
    expect(formatQuantity(1204, "snippet")).toBe("1,204 snippets");
    expect(formatQuantity(2, "person", "people")).toBe("2 people");
    expect(plural("line", 1)).toBe("line");
  });
});
