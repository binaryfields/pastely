import { WifiOff } from "lucide-react";
import { useOnline } from "@/shared/hooks/use-online";

/** Shown while the browser is offline (PRD G-7). Writes are paused; drafts stay in this tab. */
export function OfflineBanner() {
  const online = useOnline();
  if (online) return null;
  return (
    <div
      role="status"
      className="border-hairline-soft bg-card flex items-center gap-3 border-b px-4 py-2.5 text-sm sm:px-7"
    >
      <WifiOff className="text-destructive size-4 shrink-0" aria-hidden="true" />
      <span>
        You're offline. Publishing, likes and deletes are paused until you reconnect. Reading and copying
        still work, and drafts are kept.
      </span>
    </div>
  );
}
