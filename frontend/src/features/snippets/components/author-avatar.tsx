import { cn } from "@/shared/lib/utils";

const PALETTE = ["#B98CFF", "#5EB1FF", "#4FD1C5", "#FACC15", "#4ADE80", "#FF9F6B"];

function hash(value: string): number {
  let h = 0;
  for (const char of value) h = (h * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  return h;
}

/** A decorative initial in a color derived from the username; tinted for either theme. */
export function AuthorAvatar({ username, className }: { username: string; className?: string }) {
  const color = PALETTE[hash(username) % PALETTE.length] ?? "#B98CFF";
  const initial = [...username][0]?.toUpperCase() ?? "?";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "tinted-avatar flex size-[30px] shrink-0 items-center justify-center rounded-full text-[13px] font-semibold",
        className,
      )}
      style={{ "--lang": color } as React.CSSProperties}
    >
      {initial}
    </span>
  );
}
