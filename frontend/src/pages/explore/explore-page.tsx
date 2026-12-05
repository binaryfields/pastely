import { useBreadcrumbs } from "@/shared/hooks/use-breadcrumbs";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";

/** Placeholder until the Explore timeline lands in M1. */
export function ExplorePage() {
  useDocumentTitle("Explore");
  useBreadcrumbs([{ label: "explore" }]);
  return (
    <main className="flex-1 px-4 pt-10 pb-14 sm:px-14">
      <h1 className="text-[44px] leading-[52px] font-semibold tracking-[-0.03em]">Explore</h1>
      <p className="text-muted-foreground mt-2">Public snippets will appear here.</p>
    </main>
  );
}
