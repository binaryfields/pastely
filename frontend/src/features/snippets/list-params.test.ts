import { describe, expect, it } from "vitest";
import { toApiParams } from "./list-params";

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
});
