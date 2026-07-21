/** Shared, locale-friendly formatters so dates and sizes read the same everywhere. */

const dateFmt = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : dateFmt.format(d);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(bytes < 10240 ? 2 : 1)} KB`;
}

export function formatCount(n: number, singular: string): string {
  return `${n.toLocaleString()} ${n === 1 ? singular : `${singular}s`}`;
}
