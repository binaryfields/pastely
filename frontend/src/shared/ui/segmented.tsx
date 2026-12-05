import { useId } from "react";
import { cn } from "@/shared/lib/utils";

interface SegmentedOption {
  value: string;
  label: string;
}

interface SegmentedProps extends Omit<React.ComponentProps<"fieldset">, "onChange"> {
  options: SegmentedOption[];
  value: string;
  onValueChange: (value: string) => void;
  "aria-label": string;
}

/**
 * A one-click choice among a few options (PRD C-15). Native radio inputs styled as segments: the
 * browser provides radio semantics, a single tab stop, and arrow keys that move and select.
 */
function Segmented({
  options,
  value,
  onValueChange,
  className,
  "aria-label": label,
  ...props
}: SegmentedProps) {
  const name = useId();
  return (
    <fieldset
      data-slot="segmented"
      className={cn("bg-card inline-flex max-w-full flex-wrap rounded-xl border p-[3px]", className)}
      {...props}
    >
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className="text-muted-foreground hover:text-foreground has-[:checked]:bg-secondary has-[:checked]:text-foreground has-[:focus-visible]:ring-ring flex h-11 cursor-pointer items-center rounded-[9px] px-3 text-sm whitespace-nowrap transition-colors has-[:focus-visible]:ring-2"
        >
          <input
            type="radio"
            className="sr-only"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onValueChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

export { Segmented, type SegmentedOption };
