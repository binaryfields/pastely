import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { formatBytes, formatCompact, formatRelative } from "@/shared/lib/format";
import { languageInfo } from "@/shared/lib/languages";
import { cn } from "@/shared/lib/utils";
import { Skeleton } from "@/shared/ui/skeleton";
import { SORT_KEYS, SORT_LABELS, type SortKey } from "../../list-params";
import { useSnippetList } from "../../queries";

interface AuthorSidebarProps {
  username: string;
  currentId: string;
}

/** "More from @author" (PRD R-13). A list request, so it counts no views. */
export function AuthorSidebar({ username, currentId }: AuthorSidebarProps) {
  const [sort, setSort] = useState<SortKey>("date");
  const list = useSnippetList({ username, sort, reverse: false, page: 1, pageSize: 8 });

  return (
    <nav aria-label={`More from @${username}`}>
      <div className="flex items-baseline gap-2.5 px-2.5">
        <h2 className="text-[17px] font-medium">More from @{username}</h2>
        {list.data && <span className="text-muted-foreground text-sm">{list.data.total} snippets</span>}
      </div>
      <fieldset className="mt-4 flex flex-wrap gap-1 px-1.5">
        <legend className="sr-only">Sort</legend>
        {SORT_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={sort === key}
            onClick={() => setSort(key)}
            className={cn(
              "flex h-11 items-center rounded-[10px] px-3.5 text-sm",
              sort === key ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {SORT_LABELS[key]}
          </button>
        ))}
      </fieldset>
      {list.isPending && (
        <div className="mt-4 flex flex-col gap-2 px-3" aria-hidden="true">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      )}
      <ul className="mt-4 flex flex-col gap-1">
        {list.data?.items.map((item) => {
          const language = languageInfo(item.language);
          const current = item.id === currentId;
          return (
            <li key={item.id}>
              <Link
                to="/s/$id"
                params={{ id: item.id }}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "text-foreground flex gap-3 rounded-xl p-3 no-underline",
                  current ? "bg-muted" : "hover:bg-[#0D0D0D]",
                )}
              >
                <span
                  aria-hidden="true"
                  className="mt-[3px] size-4 shrink-0 rounded"
                  style={{ background: language.color }}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-3">
                    <span className="min-w-0 flex-1 truncate font-medium">{item.title}</span>
                    <span className="text-muted-foreground font-mono text-[13px]">
                      {formatCompact(item.views)}
                      <span className="sr-only"> views</span>
                    </span>
                  </span>
                  <span className="text-muted-foreground mt-1 flex gap-3 text-[13px] leading-5">
                    <span className="flex-1 truncate">
                      {language.label} · {formatBytes(item.size)}
                    </span>
                    <span>{formatRelative(item.createdAt)}</span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
