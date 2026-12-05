import type { ReactNode } from "react";

interface ListLayoutProps {
  rail: ReactNode;
  children: ReactNode;
}

/** The Stream · Log two-column layout (PRD §6.3): rail on the left, list on the right. */
export function ListLayout({ rail, children }: ListLayoutProps) {
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      {rail && (
        <aside
          aria-label="Sort and insights"
          className="border-hairline-soft order-2 border-t px-6 py-7 lg:order-1 lg:w-[340px] lg:shrink-0 lg:border-t-0 lg:border-r"
        >
          {rail}
        </aside>
      )}
      <main className="order-1 min-w-0 flex-1 px-4 pt-10 pb-14 sm:px-10 lg:order-2 lg:px-14">
        <div className="max-w-[1000px]">{children}</div>
      </main>
    </div>
  );
}
