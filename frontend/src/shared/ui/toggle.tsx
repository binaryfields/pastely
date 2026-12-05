import { cva, type VariantProps } from "class-variance-authority";
import { Toggle as TogglePrimitive } from "radix-ui";
import type * as React from "react";
import { cn } from "@/shared/lib/utils";

const toggleVariants = cva(
  "hover:bg-muted hover:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground dark:aria-invalid:ring-destructive/40 inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border-input hover:bg-accent hover:text-accent-foreground border bg-transparent",
        /** Pastely: the like toggle, pink when pressed (PRD §7.1.1). */
        like: "border-input text-foreground hover:bg-accent data-[state=on]:border-like-border data-[state=on]:bg-like-surface data-[state=on]:text-like hover:data-[state=on]:bg-like-surface border bg-transparent",
        /** Pastely: one option in a row of choices (sort, page size); filled when pressed. */
        pill: "text-muted-foreground hover:text-foreground data-[state=on]:bg-secondary hover:data-[state=on]:bg-secondary data-[state=on]:text-foreground font-normal transition-colors hover:bg-transparent",
        /** Pastely: a bordered, rounded pill for mobile rows (PRD D-15). */
        chip: "text-muted-foreground data-[state=on]:bg-secondary hover:data-[state=on]:bg-secondary data-[state=on]:text-foreground border font-normal transition-colors hover:bg-transparent data-[state=on]:border-transparent",
      },
      size: {
        default: "h-11 min-w-11 rounded-[10px] px-4",
        sm: "h-8 min-w-8 px-1.5",
        lg: "h-10 min-w-10 px-2.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Toggle, toggleVariants };
