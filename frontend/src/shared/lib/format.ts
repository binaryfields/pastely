const countFormat = new Intl.NumberFormat("en-US");
const compactFormat = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const relativeFormat = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const absoluteFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
const clockFormat = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });
const shortDateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const weekdayDateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatCount(value: number): string {
  return countFormat.format(value);
}

/** The noun for a count: plural("snippet", 1) is "snippet", plural("person", 2, "people") is "people". */
export function plural(one: string, count: number, many = `${one}s`): string {
  return count === 1 ? one : many;
}

/** A count with its noun: "1 snippet", "1,204 snippets". */
export function formatQuantity(count: number, one: string, many?: string): string {
  return `${formatCount(count)} ${plural(one, count, many)}`;
}

/** 12.4k style, used where space is tight. */
export function formatCompact(value: number): string {
  return value < 10_000 ? countFormat.format(value) : compactFormat.format(value).toLowerCase();
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  const rounded = value >= 10 ? Math.round(value).toString() : value.toFixed(1).replace(/\.0$/, "");
  return `${rounded} ${units[unit]}`;
}

const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

export function formatRelative(date: Date, now: Date = new Date()): string {
  const seconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 45) return "just now";
  for (const [unit, size] of STEPS) {
    if (abs >= size) return relativeFormat.format(Math.round(seconds / size), unit);
  }
  return relativeFormat.format(Math.round(seconds / 60), "minute");
}

export function formatAbsolute(date: Date): string {
  return absoluteFormat.format(date);
}

export function formatClock(date: Date): string {
  return clockFormat.format(date);
}

export function formatShortDate(date: Date): string {
  return shortDateFormat.format(date);
}

export function formatDate(date: Date): string {
  return dateFormat.format(date);
}

/**
 * The expiry the server computed at creation: created_at plus whole days (PRD C-12). The API never
 * returns it (B-2), so this is known only right after publishing.
 */
export function expiryDate(createdAt: Date, days: number): Date {
  const date = new Date(createdAt);
  date.setDate(date.getDate() + days);
  return date;
}

/** "Tue, 15 Dec 2026". */
export function formatWeekdayDate(date: Date): string {
  const parts = weekdayDateFormat.formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("weekday")}, ${get("day")} ${get("month")} ${get("year")}`;
}

/** "tomorrow", "in 7 days". */
export function formatInDays(days: number): string {
  return relativeFormat.format(days, "day");
}
