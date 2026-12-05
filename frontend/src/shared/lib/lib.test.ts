import { describe, expect, it } from "vitest";
import { dayLabel, groupByDay } from "./days";
import { formatBytes, formatCompact } from "./format";
import { languageInfo } from "./languages";
import { safeNext } from "./redirect";
import { codePointLength, firstLine, slugify, utf8ByteLength } from "./text";

describe("text", () => {
  it("counts code points like the server", () => {
    expect(codePointLength("😀")).toBe(1);
    expect("😀".length).toBe(2);
    expect(codePointLength("a".repeat(100))).toBe(100);
  });

  it("counts UTF-8 bytes", () => {
    expect(utf8ByteLength("a".repeat(72))).toBe(72);
    expect(utf8ByteLength("é")).toBe(2);
    expect(utf8ByteLength("😀")).toBe(4);
  });

  it("finds the first non-empty line and slugifies titles", () => {
    expect(firstLine("\n\n  x = 1\ny")).toBe("  x = 1");
    expect(slugify("useDebounced — a tiny hook!")).toBe("usedebounced-a-tiny-hook");
    expect(slugify("###")).toBe("snippet");
  });
});

describe("safeNext", () => {
  const origin = "https://pastely.test";
  it.each([
    ["/s/abc?x=1#L3", "/s/abc?x=1#L3"],
    ["//evil.com", "/"],
    ["/\\evil.com", "/"],
    ["https://evil.com/x", "/"],
    ["javascript:alert(1)", "/"],
    ["/login", "/"],
    ["/register?next=/new", "/"],
    [undefined, "/"],
    ["", "/"],
  ])("%s → %s", (next, expected) => {
    expect(safeNext(next, origin)).toBe(expected);
  });
});

describe("days", () => {
  const now = new Date(2026, 11, 8, 12, 0);
  it("labels today, yesterday and older days", () => {
    expect(dayLabel(new Date(2026, 11, 8, 1), now)).toBe("Today");
    expect(dayLabel(new Date(2026, 11, 7, 23), now)).toBe("Yesterday");
    expect(dayLabel(new Date(2026, 11, 6, 9), now)).toBe("Sunday, 6 December");
    expect(dayLabel(new Date(2025, 11, 6, 9), now)).toBe("Saturday, 6 December 2025");
  });

  it("groups consecutive items by local day and keeps their order", () => {
    const dates = [new Date(2026, 11, 8, 11), new Date(2026, 11, 8, 9), new Date(2026, 11, 7, 21)];
    const groups = groupByDay(dates, (d) => d, now);
    expect(groups.map((g) => [g.label, g.items.length])).toEqual([
      ["Today", 2],
      ["Yesterday", 1],
    ]);
  });
});

describe("format and languages", () => {
  it("formats sizes and counts", () => {
    expect(formatBytes(390)).toBe("390 B");
    expect(formatBytes(1434)).toBe("1.4 KB");
    expect(formatBytes(2048)).toBe("2 KB");
    expect(formatCompact(1204)).toBe("1,204");
    expect(formatCompact(12_410)).toBe("12.4k");
  });

  it("tolerates unknown and empty languages", () => {
    expect(languageInfo("TypeScript").label).toBe("TypeScript");
    expect(languageInfo("").label).toBe("Plain text");
    expect(languageInfo("cobol")).toMatchObject({ label: "cobol", shiki: null });
  });
});

describe("expiry (C-12)", () => {
  it("adds whole days to the creation time", async () => {
    const { expiryDate, formatDate } = await import("./format");
    const created = new Date(2026, 11, 8, 9, 14);
    expect(formatDate(expiryDate(created, 7))).toBe("15 Dec 2026");
    expect(formatDate(expiryDate(created, 365))).toBe("8 Dec 2027");
  });
});
