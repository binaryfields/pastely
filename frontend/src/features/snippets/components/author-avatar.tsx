import { cn } from "@/shared/lib/utils";

const PALETTE: [string, string][] = [
  ["#1E1830", "#B98CFF"],
  ["#14243A", "#5EB1FF"],
  ["#0F2A27", "#4FD1C5"],
  ["#2A2410", "#FACC15"],
  ["#10291A", "#4ADE80"],
  ["#2E1A10", "#FF9F6B"],
];

function hash(value: string): number {
  let h = 0;
  for (const char of value) h = (h * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  return h;
}

/** A decorative initial in a color derived from the username. */
export function AuthorAvatar({ username, className }: { username: string; className?: string }) {
  const [bg, fg] = PALETTE[hash(username) % PALETTE.length] ?? PALETTE[0] ?? ["#1A1A1A", "#EDEDED"];
  const initial = [...username][0]?.toUpperCase() ?? "?";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-[30px] shrink-0 items-center justify-center rounded-full text-[13px] font-semibold",
        className,
      )}
      style={{ background: bg, color: fg }}
    >
      {initial}
    </span>
  );
}
