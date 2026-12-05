import { useId } from "react";
import { groupByDay } from "@/shared/lib/days";
import type { SnippetSummary } from "../../model";
import { DayGroupHeader } from "./day-group-header";
import { SnippetRow } from "./snippet-row";

interface SnippetTimelineProps {
  items: SnippetSummary[];
  /** Group by local day; true only for the date sort (PRD D-12). */
  grouped: boolean;
}

export function SnippetTimeline({ items, grouped }: SnippetTimelineProps) {
  const baseId = useId();

  if (!grouped) {
    return (
      <ol className="mt-8 flex flex-col gap-1">
        {items.map((snippet) => (
          <SnippetRow key={snippet.id} snippet={snippet} timeFormat="date" />
        ))}
      </ol>
    );
  }

  return (
    <div className="flex flex-col">
      {groupByDay(items, (item) => item.createdAt).map((group) => {
        const headingId = `${baseId}-${group.key}`;
        return (
          <section key={group.key} aria-labelledby={headingId} className="mt-8">
            <DayGroupHeader id={headingId} label={group.label} items={group.items} />
            <ol className="mt-3 flex flex-col gap-1">
              {group.items.map((snippet) => (
                <SnippetRow key={snippet.id} snippet={snippet} timeFormat="clock" />
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
