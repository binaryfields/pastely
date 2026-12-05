import { Toggle } from "@/shared/ui/toggle";
import { PAGE_SIZES, type PageSize } from "../../list-params";

interface PageSizeControlProps {
  value: PageSize;
  onChange: (size: PageSize) => void;
}

/** Snippets per page (PRD D-11). */
export function PageSizeControl({ value, onChange }: PageSizeControlProps) {
  return (
    <fieldset className="mt-2 flex min-h-11 items-center gap-3 text-sm">
      <legend className="sr-only">Snippets per page</legend>
      <span aria-hidden="true" className="text-muted-foreground flex-1">
        Per page
      </span>
      <span className="flex gap-1">
        {PAGE_SIZES.map((size) => (
          <Toggle
            key={size}
            variant="pill"
            className="px-2.5 font-mono text-[13px]"
            aria-label={`${size} per page`}
            pressed={value === size}
            onPressedChange={() => onChange(size)}
          >
            {size}
          </Toggle>
        ))}
      </span>
    </fieldset>
  );
}
