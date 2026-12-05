import { ArrowDownUp } from "lucide-react";
import { useId } from "react";
import { Switch } from "@/shared/ui/switch";
import { Toggle } from "@/shared/ui/toggle";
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
    return (
      <fieldset className="-mx-4 flex [scrollbar-width:none] gap-1.5 overflow-x-auto px-4 pb-1">
        <legend className="sr-only">Sort by</legend>
        {SORT_KEYS.map((key) => (
          <Toggle
            key={key}
            variant="chip"
            className="shrink-0 rounded-full px-3.5"
            pressed={sort === key}
            onPressedChange={() => onChange({ sort: key, reverse: false })}
          >
            {SORT_LABELS[key]}
          </Toggle>
        ))}
        <Toggle
          variant="chip"
          className="w-11 shrink-0 rounded-full"
          aria-label={`Reverse order (${reversedLabel(sort)})`}
          pressed={reverse}
          onPressedChange={(pressed) => onChange({ sort, reverse: pressed })}
        >
          <ArrowDownUp />
        </Toggle>
      </fieldset>
    );
  }
  return (
    <section aria-label="Sort">
      <h2 className="text-muted-foreground text-sm font-medium">Sort</h2>
      <fieldset className="mt-3 flex flex-wrap gap-1">
        <legend className="sr-only">Sort by</legend>
        {SORT_KEYS.map((key) => (
          <Toggle
            key={key}
            variant="pill"
            className="px-3.5"
            pressed={sort === key}
            onPressedChange={() => onChange({ sort: key, reverse: false })}
          >
            {SORT_LABELS[key]}
          </Toggle>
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
