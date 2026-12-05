import { Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { formatAbsolute, formatClock, formatCompact, formatShortDate } from "@/shared/lib/format";
import { languageInfo } from "@/shared/lib/languages";
import { firstLine } from "@/shared/lib/text";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/shared/ui/collapsible";
import type { SnippetSummary } from "../../model";
import { Peek } from "./peek";

interface SnippetRowProps {
  snippet: SnippetSummary;
  /** "clock" inside day groups, "date" in flat lists (PRD D-12). */
  timeFormat: "clock" | "date";
}

/** One row of the Stream · Log timeline (PRD §6.3, D-1). */
export function SnippetRow({ snippet, timeFormat }: SnippetRowProps) {
  const [open, setOpen] = useState(false);
  const language = languageInfo(snippet.language);
  const time = timeFormat === "clock" ? formatClock(snippet.createdAt) : formatShortDate(snippet.createdAt);

  return (
    <li className="grid grid-cols-[44px_12px_minmax(0,1fr)] gap-x-2 sm:grid-cols-[64px_16px_minmax(0,1fr)] sm:gap-x-4">
      <time
        dateTime={snippet.createdAt.toISOString()}
        title={formatAbsolute(snippet.createdAt)}
        className="text-muted-foreground pt-[13px] text-right font-mono text-[13px] leading-[22px]"
      >
        {time}
      </time>
      <span aria-hidden="true" className="relative">
        <span className="bg-border absolute top-0 -bottom-1 left-1/2 w-px -translate-x-1/2" />
        <span
          className="ring-background absolute top-[18px] left-1/2 size-2.5 -translate-x-1/2 rounded-full ring-4"
          style={{ background: language.color }}
        />
      </span>
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        className={cn("rounded-xl border", open ? "border-border bg-[#0D0D0D]" : "border-transparent")}
      >
        <div className="flex items-center gap-1 pr-1 pl-3 sm:gap-2 sm:pl-4">
          <Link
            to="/s/$id"
            params={{ id: snippet.id }}
            className="text-foreground block min-w-0 flex-1 rounded-md py-3 no-underline"
          >
            <span className="flex items-baseline gap-4">
              <span className="line-clamp-2 min-w-0 flex-1 font-medium sm:line-clamp-none sm:truncate">
                {snippet.title}
              </span>
              <span className="shrink-0 text-right font-mono text-[13px] sm:w-[72px]">
                {formatCompact(snippet.views)}
                <span className="sr-only"> views</span>
              </span>
            </span>
            <span className="mt-1 flex items-baseline gap-3 text-[13px] leading-5">
              <span className="shrink-0" style={{ color: language.color }}>
                {language.label}
              </span>
              <span className="min-w-0 flex-1 truncate font-mono text-xs text-[#8F8F8F] max-sm:invisible">
                {firstLine(snippet.excerpt)}
              </span>
              <span className="text-muted-foreground max-w-[45%] shrink-0 truncate text-right sm:w-[88px] sm:max-w-none">
                @{snippet.username}
              </span>
            </span>
          </Link>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={`Peek at ${snippet.title}`}>
              <ChevronDown
                className={cn("text-muted-foreground size-[18px] transition-transform", open && "rotate-180")}
              />
            </Button>
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent>
          <Peek snippet={snippet} />
        </CollapsibleContent>
      </Collapsible>
    </li>
  );
}
