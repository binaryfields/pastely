import { plural } from "@/shared/lib/format";
import { languageInfo } from "@/shared/lib/languages";
import type { SnippetSummary } from "../../model";

interface DayGroupHeaderProps {
  id: string;
  label: string;
  items: SnippetSummary[];
}

export function DayGroupHeader({ id, label, items }: DayGroupHeaderProps) {
  return (
    <div className="flex items-center gap-3 pl-14 sm:pl-24">
      <h2 id={id} className="text-lg leading-[26px] font-medium">
        {label}
      </h2>
      <span className="bg-secondary text-muted-foreground flex h-[22px] items-center rounded-full px-2 font-mono text-xs">
        {items.length}
        <span className="sr-only"> {plural("snippet", items.length)}</span>
      </span>
      <span aria-hidden="true" className="flex h-1.5 w-24 gap-0.5">
        {items.map((item) => (
          <span
            key={item.id}
            className="flex-1 rounded-[2px]"
            style={{ background: languageInfo(item.language).color }}
          />
        ))}
      </span>
    </div>
  );
}
