import { cn } from "@/shared/lib/utils";
import { languageMeta } from "@/shared/lib/languages";

interface LanguageBadgeProps {
  language?: string;
  className?: string;
}

/** A colored dot + label that gives each language a recognizable identity. */
export function LanguageBadge({ language, className }: LanguageBadgeProps) {
  const { label, color } = languageMeta(language);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground",
        className,
      )}
    >
      <span
        aria-hidden
        className="size-2.5 shrink-0 rounded-full ring-1 ring-inset ring-black/10 dark:ring-white/10"
        style={{ backgroundColor: color }}
      />
      {label}
    </span>
  );
}
