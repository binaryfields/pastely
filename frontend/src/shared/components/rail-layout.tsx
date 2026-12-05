import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

interface RailLayoutProps {
  /** Rail content; nothing renders when it is empty. */
  rail: ReactNode;
  railLabel?: string;
  railClassName?: string;
  mainClassName?: string;
  children: ReactNode;
}

/**
 * The two-column page layout (PRD §6.3): the rail on the left and the main content on the right.
 * Below 1024 px the rail moves under the content.
 */
export function RailLayout({ rail, railLabel, railClassName, mainClassName, children }: RailLayoutProps) {
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      {rail && (
        <aside
          aria-label={railLabel}
          className={cn(
            "border-hairline-soft order-2 border-t lg:order-1 lg:shrink-0 lg:border-t-0 lg:border-r",
            railClassName,
          )}
        >
          {rail}
        </aside>
      )}
      <main className={cn("order-1 min-w-0 flex-1 px-4 pb-14 sm:px-10 lg:order-2 lg:px-14", mainClassName)}>
        {children}
      </main>
    </div>
  );
}
