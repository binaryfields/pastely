import { Link } from "react-router-dom";
import { FileCode2, PlusCircle, ServerCrash } from "lucide-react";
import { SnippetCard } from "./SnippetCard";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import type { Snippet } from "@/features/snippets/api";

interface SnippetGridProps {
  snippets?: Snippet[];
  isLoading: boolean;
  error: Error | null;
  emptyTitle?: string;
  emptyHint?: string;
}

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b bg-muted/30 px-4 py-2.5">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3 w-16" />
      </div>
      <div className="space-y-2 p-4">
        <Skeleton className="h-3 w-4/5" />
        <Skeleton className="h-3 w-3/5" />
        <Skeleton className="h-3 w-11/12" />
        <Skeleton className="h-3 w-2/3" />
      </div>
      <div className="border-t px-4 py-2.5">
        <Skeleton className="h-3 w-40" />
      </div>
    </div>
  );
}

export function SnippetGrid({
  snippets,
  isLoading,
  error,
  emptyTitle = "No snippets yet",
  emptyHint = "Be the first to paste something worth sharing.",
}: SnippetGridProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
        <ServerCrash className="size-8 text-muted-foreground" />
        <div>
          <p className="font-medium">Couldn't load snippets</p>
          <p className="text-sm text-muted-foreground">
            The server didn't respond. Check your connection and try again.
          </p>
        </div>
      </div>
    );
  }

  if (!snippets || snippets.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed py-16 text-center">
        <FileCode2 className="size-8 text-muted-foreground" />
        <div>
          <p className="font-medium">{emptyTitle}</p>
          <p className="text-sm text-muted-foreground">{emptyHint}</p>
        </div>
        <Button asChild size="sm">
          <Link to="/create">
            <PlusCircle className="size-4" />
            New snippet
          </Link>
        </Button>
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
