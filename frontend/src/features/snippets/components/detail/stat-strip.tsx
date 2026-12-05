import { formatAbsolute, formatBytes, formatCount, formatRelative } from "@/shared/lib/format";
import { lineCount } from "@/shared/lib/text";
import type { SnippetDetail } from "../../model";

function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub: React.ReactNode }) {
  return (
    <div className="border-border px-6 py-5 not-last:border-r max-sm:not-last:border-r-0 max-sm:not-last:border-b">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="mt-2 text-[32px] leading-10 font-semibold tracking-[-0.02em] tabular-nums">{value}</dd>
      <dd className="text-muted-foreground mt-1.5 text-sm">{sub}</dd>
    </div>
  );
}

/** Views · Likes · Size · Created (PRD §6.3). Views is shown exactly as returned (R-1). */
export function StatStrip({ snippet, compact = false }: { snippet: SnippetDetail; compact?: boolean }) {
  const lines = lineCount(snippet.content);
  if (compact) {
    // Mobile (PRD R-14): one row of four; Created moves to the header's meta line.
    const cells: [string, string][] = [
      ["Views", formatCount(snippet.views)],
      ["Likes", formatCount(snippet.likes)],
      ["Size", formatBytes(snippet.size)],
      ["Lines", formatCount(lines)],
    ];
    return (
      <dl className="bg-card mt-4 grid grid-cols-4 rounded-[14px] border">
        {cells.map(([label, value]) => (
          <div key={label} className="border-border px-3 py-2.5 not-last:border-r">
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="mt-0.5 text-[17px] font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <dl className="border-border bg-card mt-8 grid grid-cols-1 overflow-hidden rounded-2xl border sm:grid-cols-2 lg:grid-cols-4">
      <Stat label="Views" value={formatCount(snippet.views)} sub="all time" />
      <Stat
        label="Likes"
        value={
          <span className="flex items-baseline gap-2.5">
            {formatCount(snippet.likes)}
            {snippet.liked && <span className="text-like font-mono text-sm font-normal">+1 you</span>}
          </span>
        }
        sub={snippet.likes === 1 ? "from 1 person" : `from ${formatCount(snippet.likes)} people`}
      />
      <Stat
        label="Size"
        value={formatBytes(snippet.size)}
        sub={lines === 1 ? "1 line" : `${formatCount(lines)} lines`}
      />
      <Stat
        label="Created"
        value={<time dateTime={snippet.createdAt.toISOString()}>{formatRelative(snippet.createdAt)}</time>}
        sub={formatAbsolute(snippet.createdAt)}
      />
    </dl>
  );
}
