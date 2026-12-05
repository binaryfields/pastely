import { describe, expect, it } from "vitest";
import { LIST_SEARCH_DEFAULTS, parseListSearch } from "./search";

// Search params arrive as untrusted values; the input type only describes what links may pass.
const parse = (search: Record<string, unknown>) => parseListSearch(search as never);

describe("list search (D-4, D-11)", () => {
  it("parses valid values and fills in the defaults", () => {
    expect(parse({ sort: "views", reverse: "true", page: "3" })).toEqual({
      sort: "views",
      reverse: true,
      page: 3,
      size: 20,
    });
    expect(parse({ size: "50" })).toEqual({ ...LIST_SEARCH_DEFAULTS, size: 50 });
    expect(parse({})).toEqual(LIST_SEARCH_DEFAULTS);
  });

  it("replaces invalid values with the defaults and clamps the page", () => {
    expect(parse({ sort: "bogus", page: "-4", reverse: "nope", size: "75" })).toEqual(LIST_SEARCH_DEFAULTS);
    expect(parse({ page: "1e12" }).page).toBe(1_000_000);
  });
});
