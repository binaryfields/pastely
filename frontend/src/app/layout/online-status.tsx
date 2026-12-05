import { useOnline } from "@/shared/hooks/use-online";

export function OnlineStatus() {
  const online = useOnline();
  return (
    <span role="status" className="text-muted-foreground flex items-center gap-2 text-sm">
      <span
        aria-hidden="true"
        className="size-2 rounded-full"
        style={{ background: online ? "var(--online)" : "var(--destructive)" }}
      />
      {online ? "Online" : "Offline"}
    </span>
  );
}
