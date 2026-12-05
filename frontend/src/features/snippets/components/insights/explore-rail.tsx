import type { ReactNode } from "react";
import { Skeleton } from "@/shared/ui/skeleton";
import { useInsights } from "../../queries";
import { ActiveAuthors } from "./active-authors";
import { LanguageMix } from "./language-mix";

/** The Explore rail (PRD §6.3): sort controls first, then the "last 100" insights. */
export function ExploreRail({ sortControls }: { sortControls: ReactNode }) {
  const insights = useInsights();
  return (
    <div className="flex flex-col gap-7">
      {sortControls}
      {insights.isPending && (
        <div className="border-hairline-soft flex flex-col gap-3 border-t pt-6" aria-hidden="true">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-24 w-full" />
        </div>
      )}
      {insights.data && insights.data.sampleSize > 0 && (
        <>
          <div className="border-hairline-soft border-t pt-6">
            <LanguageMix languages={insights.data.languages} sampleSize={insights.data.sampleSize} />
          </div>
          <div className="border-hairline-soft border-t pt-6">
            <ActiveAuthors authors={insights.data.authors} sampleSize={insights.data.sampleSize} />
          </div>
        </>
      )}
    </div>
  );
}
