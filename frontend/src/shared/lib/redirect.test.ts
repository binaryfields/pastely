import { describe, expect, it } from "vitest";
import { safeNext } from "./redirect";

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
