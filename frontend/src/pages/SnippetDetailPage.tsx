import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Eye } from "lucide-react";
import { CodeViewer } from "@/features/snippets/components/CodeViewer";
import { LanguageBadge } from "@/features/snippets/components/LanguageBadge";
import { LikeButton } from "@/features/snippets/components/LikeButton";
import { SnippetActions } from "@/features/snippets/components/SnippetActions";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { formatBytes, formatCount, formatDate } from "@/shared/lib/format";
import { useSnippet } from "@/features/snippets/hooks";
import { ApiClientError } from "@/shared/api/client";

export function SnippetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: snippet, isLoading, error } = useSnippet(id!);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Skeleton className="h-4 w-32" />
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !snippet) {
    const notFound = error instanceof ApiClientError && error.status === 404;
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-20 text-center">
        <p className="font-mono text-5xl font-bold text-primary">
          {notFound ? "404" : "500"}
        </p>
        <div>
          <p className="font-display text-lg font-semibold">
            {notFound ? "This snippet doesn't exist" : "Something went wrong"}
          </p>
          <p className="text-sm text-muted-foreground">
            {notFound
              ? "It may have expired or been deleted."
              : "We couldn't load this snippet. Try again in a moment."}
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/">
            <ArrowLeft className="size-4" />
            Back to snippets
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        Back to snippets
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <h1 className="font-display text-2xl font-bold tracking-tight text-balance">
            {snippet.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
            <LanguageBadge language={snippet.language} />
            <span aria-hidden className="text-border">
              |
            </span>
            <span>
              by{" "}
              <Link
                to={`/users/${snippet.username}`}
                className="font-medium text-foreground/80 underline-offset-4 hover:text-foreground hover:underline"
              >
                {snippet.username}
              </Link>
            </span>
            <span aria-hidden>·</span>
            <span>{formatDate(snippet.created_at)}</span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1">
              <Eye className="size-3.5" />
              {formatCount(snippet.views, "view")}
            </span>
            <span aria-hidden>·</span>
            <LikeButton snippet={snippet} />
            <span aria-hidden>·</span>
            <span className="font-mono text-xs tabular-nums">
              {formatBytes(snippet.size)}
            </span>
          </div>
        </div>
        <SnippetActions snippet={snippet} />
      </div>

      <CodeViewer
        title={snippet.title}
        code={snippet.content}
        language={snippet.language}
      />
    </div>
  );
}
