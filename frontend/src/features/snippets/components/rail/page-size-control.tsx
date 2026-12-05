import { cn } from "@/shared/lib/utils";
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
          <button
            key={size}
            type="button"
            aria-pressed={value === size}
            aria-label={`${size} per page`}
            onClick={() => onChange(size)}
            className={cn(
              "h-11 min-w-11 rounded-[10px] px-2.5 font-mono text-[13px] transition-colors",
              value === size ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {size}
          </button>
        ))}
      </span>
    </fieldset>
  );
}
