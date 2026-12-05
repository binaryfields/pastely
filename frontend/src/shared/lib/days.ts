const weekdayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });
const weekdayYearFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** Local calendar day key, YYYY-MM-DD. */
export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** "Today", "Yesterday", or "Sunday, 6 December" (with the year when it differs). */
export function dayLabel(date: Date, now: Date = new Date()): string {
  const today = dayKey(now);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const key = dayKey(date);
  if (key === today) return "Today";
  if (key === dayKey(yesterday)) return "Yesterday";
  const format = date.getFullYear() === now.getFullYear() ? weekdayFormat : weekdayYearFormat;
  return format.format(date).replace(/^(\w+) /, "$1, ");
}

export interface DayGroup<T> {
  key: string;
  label: string;
  items: T[];
}

/** Groups items (already sorted) by local day, keeping their order (PRD D-12). */
export function groupByDay<T>(items: T[], getDate: (item: T) => Date, now: Date = new Date()): DayGroup<T>[] {
  const groups: DayGroup<T>[] = [];
  for (const item of items) {
    const date = getDate(item);
    const key = dayKey(date);
    const last = groups[groups.length - 1];
    if (last && last.key === key) {
      last.items.push(item);
    } else {
      groups.push({ key, label: dayLabel(date, now), items: [item] });
    }
  }
  return groups;
}
