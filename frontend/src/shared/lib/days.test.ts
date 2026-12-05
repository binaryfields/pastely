import { describe, expect, it } from "vitest";
import { dayLabel, groupByDay } from "./days";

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
