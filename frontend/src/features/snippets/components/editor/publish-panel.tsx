import type { ReactNode } from "react";
import {
  expiryDate,
  formatBytes,
  formatInDays,
  formatQuantity,
  formatWeekdayDate,
} from "@/shared/lib/format";
import { lineCount, utf8ByteLength } from "@/shared/lib/text";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import type { PublishProblem } from "./publish-problem";

interface PublishProps {
  /** Lifetime in days, for the expiry preview (PRD C-12). */
  days: number;
  content: string;
  pending: boolean;
  /** Publishing is paused, for example while offline (PRD G-7). */
  disabled: boolean;
  problem: PublishProblem | null;
}

function PublishButton({ pending, disabled, problem, className }: PublishProps & { className?: string }) {
  return (
    <Button type="submit" className={className} disabled={pending || disabled}>
      {pending ? "Publishing…" : problem?.kind === "uncertain" ? "Publish anyway" : "Publish"}
    </Button>
  );
}

/** The desktop publish panel (PRD C-14, C-16): what will be published, and the submit button. */
export function PublishPanel({
  dirty,
  alert,
  ...props
}: PublishProps & { dirty: boolean; alert: ReactNode }) {
  const { days, content } = props;
  return (
    <aside aria-label="Publish" className="bg-card rounded-2xl border p-6 lg:sticky lg:top-6">
      <h2 className="text-lg font-medium">Publish</h2>
      <dl className="mt-5 flex flex-col gap-4">
        <div>
          <dt className="text-muted-foreground text-[13px]">Visibility</dt>
          <dd className="mt-1">Public — anyone with the link</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-[13px]">Expires</dt>
          <dd className="mt-1">
            {formatWeekdayDate(expiryDate(new Date(), days))}{" "}
            <span className="text-muted-foreground">· {formatInDays(days)}</span>
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-[13px]">Size</dt>
          <dd className="mt-1 font-mono text-sm">
            {formatBytes(utf8ByteLength(content))} · {formatQuantity(lineCount(content), "line")}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-[13px]">Draft</dt>
          <dd className="mt-1 flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cn("size-2 rounded-full", dirty ? "bg-online" : "bg-input")}
            />
            {dirty ? "Saved in this tab" : "Nothing to save yet"}
          </dd>
        </div>
      </dl>

      {alert}

      <PublishButton {...props} className="mt-6 w-full" />
      <p className="text-muted-foreground mt-3 text-center text-[13px]">
        or press <span className="text-foreground font-mono">Ctrl/⌘ Enter</span>
      </p>
    </aside>
  );
}

/** Mobile (PRD C-17): a fixed bar keeps the expiry and Publish in reach while typing. */
export function PublishBar(props: PublishProps) {
  const { days, content } = props;
  return (
    <div className="bg-card border-hairline-soft fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="min-w-0 flex-1 text-[13px] leading-[18px]">
        <div>Expires {formatWeekdayDate(expiryDate(new Date(), days)).replace(/ \d{4}$/, "")}</div>
        <div className="text-muted-foreground">Public · {formatBytes(utf8ByteLength(content))}</div>
      </div>
      <PublishButton {...props} className="px-6" />
    </div>
  );
}
