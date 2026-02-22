import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Eye } from "lucide-react";
import { CodeBlock } from "@/features/snippets/components/CodeBlock";
import { LikeButton } from "@/features/snippets/components/LikeButton";
import { SnippetActions } from "@/features/snippets/components/SnippetActions";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import { useSnippet } from "@/features/snippets/hooks";
import { ApiClientError } from "@/shared/api/client";

export function SnippetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: snippet, isLoading, error } = useSnippet(id!);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl">
        <Card>
          <CardHeader>
            <div className="space-y-2">
              <Skeleton className="h-7 w-64" />
              <Skeleton className="h-4 w-96" />
            </div>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-64 w-full rounded-lg" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !snippet) {
    const notFound = error instanceof ApiClientError && error.status === 404;
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-12">
        <p className="text-muted-foreground">
          {notFound ? "Snippet not found" : "Failed to load snippet"}
        </p>
        <Button asChild variant="outline">
          <Link to="/">
            <ArrowLeft className="mr-2 size-4" />
            Back to snippets
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <Card>
        <CardHeader>
          <div className="space-y-1">
            <CardTitle className="text-2xl">{snippet.title}</CardTitle>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span>
                by{" "}
                <Link
                  to={`/users/${snippet.username}`}
                  className="hover:underline"
                >
                  {snippet.username}
                </Link>
              </span>
              <span>&middot;</span>
              <span>{new Date(snippet.created_at).toLocaleDateString()}</span>
              <span>&middot;</span>
              <span className="inline-flex items-center gap-1">
                <Eye className="size-3.5" />
                {snippet.views} views
              </span>
              <span>&middot;</span>
              <LikeButton snippet={snippet} />
            </div>
          </div>
          <CardAction>
            <SnippetActions snippet={snippet} />
          </CardAction>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {snippet.language && (
              <Badge variant="secondary">{snippet.language}</Badge>
            )}
            <span>{(snippet.size / 1024).toFixed(2)} KB</span>
          </div>
          <CodeBlock code={snippet.content} language={snippet.language} />
        </CardContent>
      </Card>
    </div>
  );
}
