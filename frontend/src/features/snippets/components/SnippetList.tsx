import { ChevronLeft, ChevronRight } from "lucide-react";
import { SnippetCard } from "./SnippetCard";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import type { Snippet } from "@/features/snippets/api";

interface SnippetListProps {
  snippets?: Snippet[];
  isLoading: boolean;
  error: Error | null;
  page: number;
  totalCount?: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
}

export function SnippetList({
  snippets,
  isLoading,
  error,
  page,
  totalCount = 0,
  pageSize = 10,
  onPageChange,
}: SnippetListProps) {
  const totalPages = Math.ceil(totalCount / pageSize);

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
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {snippets.map((snippet) => (
          <SnippetCard key={snippet.id} snippet={snippet} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            <ChevronLeft className="size-4" />
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
          >
            Next
            <ChevronRight className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
