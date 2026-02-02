import { Link } from "react-router-dom";
import { Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Snippet } from "@/api/types";

interface SnippetCardProps {
  snippet: Snippet;
}

export function SnippetCard({ snippet }: SnippetCardProps) {
  // Get first few lines for preview (content is truncated to 256 bytes from API)
  const lines = snippet.content.split("\n");
  const preview = lines.slice(0, 5).join("\n");
  const hasMore = lines.length > 5 || snippet.content.length >= 256;

  return (
    <Card className="transition-colors hover:border-primary/50">
      <Link to={`/snippets/${snippet.id}`}>
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-lg">{snippet.title}</CardTitle>
            {snippet.language && (
              <Badge variant="secondary">{snippet.language}</Badge>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>by {snippet.username}</span>
            <span>&middot;</span>
            <span>{new Date(snippet.created_at).toLocaleDateString()}</span>
            <span>&middot;</span>
            <span className="inline-flex items-center gap-1">
              <Eye className="size-3" />
              {snippet.views}
            </span>
            <span>&middot;</span>
            <span>{(snippet.size / 1024).toFixed(2)} KB</span>
          </div>
        </CardHeader>
        <CardContent>
          <pre className="overflow-hidden rounded-md bg-muted/50 p-3 text-xs">
            <code className="line-clamp-5">{preview}</code>
            {hasMore && <span className="text-muted-foreground">...</span>}
          </pre>
        </CardContent>
      </Link>
    </Card>
  );
}
