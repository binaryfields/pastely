import { SnippetCard } from "./SnippetCard";
import { Skeleton } from "@/shared/ui/skeleton";
import type { Snippet } from "@/features/snippets/api";

interface SnippetGridProps {
  snippets?: Snippet[];
  isLoading: boolean;
  error: Error | null;
}

export function SnippetGrid({ snippets, isLoading, error }: SnippetGridProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-32 w-full" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">Failed to load snippets</p>
      </div>
    );
  }

  if (!snippets || snippets.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">No snippets found</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {snippets.map((snippet) => (
        <SnippetCard key={snippet.id} snippet={snippet} />
      ))}
    </div>
  );
}
