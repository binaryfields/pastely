import { Link } from "@tanstack/react-router";
import { useCopy } from "@/shared/hooks/use-copy";
import { formatBytes } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import type { SnippetSummary } from "../../model";

/**
 * The expanded row (PRD D-13). It shows the excerpt the list already returned, so it makes no
 * request and counts no view.
 */
export function Peek({ snippet }: { snippet: SnippetSummary }) {
  const copy = useCopy();
  const lines = snippet.excerpt.split("\n");
  const truncated = snippet.excerpt.length >= 256;

  return (
    <div className="px-4 pb-4">
      <div className="border-hairline-soft bg-code overflow-hidden rounded-[10px] border py-2.5 font-mono text-xs leading-5">
        {lines.map((line, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional
          <div key={index} className="flex min-h-5">
            <span aria-hidden="true" className="text-tertiary w-10 shrink-0 pr-3.5 text-right select-none">
              {index + 1}
            </span>
            <span className="text-code-muted whitespace-pre">{line || " "}</span>
          </div>
        ))}
      </div>
      <div className="text-muted-foreground mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <Button asChild>
          <Link to="/s/$id" params={{ id: snippet.id }}>
            Open snippet
          </Link>
        </Button>
        <Button
          variant="outline"
          onClick={() => copy(`${window.location.origin}/s/${snippet.id}`, "Link copied")}
        >
          Copy link
        </Button>
        <span>
          {formatBytes(snippet.size)}
          {truncated ? " · first 256 characters shown" : ""}
        </span>
      </div>
    </div>
  );
}
