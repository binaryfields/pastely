import { AlertTriangle, Clock, FileQuestion, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import { ApiError } from "@/shared/api/errors";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

/**
 * Shared empty, error and page states (PRD G-9): an icon, a one-line explanation, and one next step.
 * No state is a dead end.
 */
interface StateProps {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/** Inside a list: a dashed panel, centered. */
export function EmptyState({ icon, title, children, actions, className }: StateProps) {
  return (
    <div
      className={cn(
        "border-input mt-10 flex flex-col items-center gap-2.5 rounded-2xl border border-dashed px-6 py-12 text-center",
        className,
      )}
    >
      {icon && <span className="text-brand [&_svg]:size-7">{icon}</span>}
      <p className="text-lg font-medium">{title}</p>
      {children && <div className="text-muted-foreground max-w-md">{children}</div>}
      {actions && <div className="mt-2 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  );
}

/** A whole page: left-aligned, vertically centered. */
export function PageState({
  icon,
  title,
  children,
  actions,
  className,
  eyebrow,
}: StateProps & { eyebrow?: string }) {
  return (
    <main
      className={cn(
        "mx-auto flex max-w-lg flex-1 flex-col items-start justify-center gap-3 px-6 py-16",
        className,
      )}
    >
      {icon && <span className="text-muted-foreground [&_svg]:size-8">{icon}</span>}
      {eyebrow && <p className="text-muted-foreground font-mono">{eyebrow}</p>}
      <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.02em]">{title}</h1>
      {children && <div className="text-muted-foreground">{children}</div>}
      {actions && <div className="mt-2 flex flex-wrap gap-3">{actions}</div>}
    </main>
  );
}

function errorCopy(error: unknown): { title: string; detail: string; icon: ReactNode } {
  const kind = error instanceof ApiError ? error.kind : "server";
  switch (kind) {
    case "network":
      return {
        title: "Can't reach Pastely",
        detail: "Check your connection. Nothing you wrote is lost.",
        icon: <WifiOff />,
      };
    case "timeout":
      return {
        title: "The server took too long",
        detail: "Try again in a moment. Nothing you wrote is lost.",
        icon: <Clock />,
      };
    case "server":
      return {
        title: "Something went wrong on our side",
        detail: "Try again in a moment. Nothing you wrote is lost.",
        icon: <AlertTriangle />,
      };
    default:
      return {
        title: "Something went wrong",
        detail: error instanceof Error ? error.message : "Try again.",
        icon: <AlertTriangle />,
      };
  }
}

/** A failed load with Retry. `variant="page"` replaces the whole page. */
export function ErrorState({
  error,
  onRetry,
  variant = "panel",
}: {
  error: unknown;
  onRetry: () => void;
  variant?: "panel" | "page";
}) {
  const copy = errorCopy(error);
  const retry = (
    <Button variant="outline" onClick={onRetry}>
      Retry
    </Button>
  );
  if (variant === "page") {
    return (
      <PageState icon={copy.icon} title={copy.title} actions={retry}>
        {copy.detail}
      </PageState>
    );
  }
  return (
    <div role="alert" className="bg-card mt-10 flex items-start gap-4 rounded-2xl border p-6">
      <span className="text-destructive mt-0.5 shrink-0 [&_svg]:size-[22px]" aria-hidden="true">
        {copy.icon}
      </span>
      <div className="flex-1">
        <p className="font-medium">{copy.title}</p>
        <p className="text-muted-foreground mt-1">{copy.detail}</p>
        <div className="mt-4">{retry}</div>
      </div>
    </div>
  );
}

export { FileQuestion as NotFoundIcon };
