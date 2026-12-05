import { ArrowDownUp } from "lucide-react";
import { useId } from "react";
import { cn } from "@/shared/lib/utils";
import { Switch } from "@/shared/ui/switch";
import { reversedLabel, SORT_KEYS, SORT_LABELS, type SortKey } from "../../list-params";

interface SortControlsProps {
  sort: SortKey;
  reverse: boolean;
  onChange: (next: { sort: SortKey; reverse: boolean }) => void;
  /** Mobile (PRD D-15): a row of chips that scrolls sideways, with an icon toggle for reverse. */
  variant?: "pills" | "chips";
}

/** Sort pills plus the Reverse order switch (PRD D-2). */
export function SortControls({ sort, reverse, onChange, variant = "pills" }: SortControlsProps) {
  const switchId = useId();
  if (variant === "chips") {
    const chip = "flex h-11 shrink-0 items-center rounded-full border text-sm transition-colors";
    return (
      <fieldset className="-mx-4 flex [scrollbar-width:none] gap-1.5 overflow-x-auto px-4 pb-1">
        <legend className="sr-only">Sort by</legend>
        {SORT_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={sort === key}
            onClick={() => onChange({ sort: key, reverse: false })}
            className={cn(
              chip,
              "px-3.5",
              sort === key ? "bg-secondary text-foreground border-transparent" : "text-muted-foreground",
            )}
          >
            {SORT_LABELS[key]}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={reverse}
          aria-label={`Reverse order (${reversedLabel(sort)})`}
          onClick={() => onChange({ sort, reverse: !reverse })}
          className={cn(
            chip,
            "w-11 justify-center",
            reverse ? "bg-secondary text-foreground border-transparent" : "text-muted-foreground",
          )}
        >
          <ArrowDownUp className="size-4" />
        </button>
      </fieldset>
    );
  }
  return (
    <section aria-label="Sort">
      <h2 className="text-muted-foreground text-sm font-medium">Sort</h2>
      <fieldset className="mt-3 flex flex-wrap gap-1">
        <legend className="sr-only">Sort by</legend>
        {SORT_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={sort === key}
            onClick={() => onChange({ sort: key, reverse: false })}
            className={cn(
              "flex h-11 items-center rounded-[10px] px-3.5 text-sm transition-colors",
              sort === key ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {SORT_LABELS[key]}
          </button>
        ))}
      </fieldset>
      <div className="text-muted-foreground mt-2 flex min-h-11 items-center gap-3 text-sm">
        <label htmlFor={switchId} className="flex-1">
          Reverse order
          <span className="sr-only"> ({reversedLabel(sort)})</span>
        </label>
        <Switch
          id={switchId}
          checked={reverse}
          onCheckedChange={(checked) => onChange({ sort, reverse: checked })}
        />
      </div>
    </section>
  );
}
