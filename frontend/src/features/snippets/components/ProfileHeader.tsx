import { formatCount } from "@/shared/lib/format";

interface ProfileHeaderProps {
  username: string;
  /** Total snippet count from the list response, if loaded. */
  count?: number;
  /** Mono eyebrow above the name (e.g. "Profile" or "Your snippets"). */
  eyebrow?: string;
}

/**
 * Text-forward header for a user's snippet collection. Reuses the hero's amber
 * "highlighter swipe" under the name so it reads as page content and brand
 * signature — deliberately unlike the top nav's logo chip.
 */
export function ProfileHeader({
  username,
  count,
  eyebrow = "Profile",
}: ProfileHeaderProps) {
  return (
    <div className="space-y-1.5">
      <p className="font-mono text-xs tracking-wide text-muted-foreground uppercase">
        {eyebrow}
      </p>
      <h1 className="font-display text-3xl font-bold tracking-tight">
        <span className="relative inline-block">
          <span
            aria-hidden
            className="absolute inset-x-[-0.1em] top-[0.62em] bottom-[0.06em] -z-10 -rotate-1 rounded-[0.1em] bg-primary/45 dark:bg-primary/70"
          />
          {username}
        </span>
      </h1>
      {count !== undefined && (
        <p className="font-mono text-xs text-muted-foreground">
          {formatCount(count, "snippet")}
        </p>
      )}
    </div>
  );
}
