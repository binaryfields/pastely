import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Copy, EllipsisVertical, Eye, Heart, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { CodeBlock } from "@/features/snippets/components/CodeBlock";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/ui/alert-dialog";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { Skeleton } from "@/shared/ui/skeleton";
import { useSnippet, useDeleteSnippet, useToggleLike } from "@/features/snippets/hooks";
import { useAuth } from "@/features/auth/useAuth";
import { cn } from "@/shared/lib/utils";

export function SnippetPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: snippet, isLoading, error } = useSnippet(id!);
  const deleteSnippet = useDeleteSnippet();
  const toggleLike = useToggleLike();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleCopy = async () => {
    if (snippet?.content) {
      await navigator.clipboard.writeText(snippet.content);
      toast.success("Copied to clipboard");
    }
  };

  const handleDelete = async () => {
    if (!snippet) return;

    try {
      await deleteSnippet.mutateAsync(snippet.id);
      toast.success("Snippet deleted");
      navigate("/dashboard");
    } catch {
      toast.error("Failed to delete snippet");
    }
  };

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
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-12">
        <p className="text-muted-foreground">Snippet not found</p>
        <Button asChild variant="outline">
          <Link to="/">
            <ArrowLeft className="mr-2 size-4" />
            Back to snippets
          </Link>
        </Button>
      </div>
    );
  }

  const isOwner = user && snippet.username === user.username;

  return (
    <div className="mx-auto max-w-4xl">
      <Card>
        <CardHeader>
          <div className="space-y-1">
            <CardTitle className="text-2xl">{snippet.title}</CardTitle>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span>by <Link to={`/users/${snippet.username}`} className="hover:underline">{snippet.username}</Link></span>
              <span>&middot;</span>
              <span>{new Date(snippet.created_at).toLocaleDateString()}</span>
              <span>&middot;</span>
              <span className="inline-flex items-center gap-1">
                <Eye className="size-3.5" />
                {snippet.views} views
              </span>
              <span>&middot;</span>
              <button
                type="button"
                className={cn(
                  "inline-flex items-center gap-1",
                  user && "cursor-pointer",
                  snippet.liked && "text-red-500",
                )}
                onClick={() => toggleLike.mutate(snippet.id)}
                disabled={!user || toggleLike.isPending}
                aria-pressed={snippet.liked}
                title={user ? undefined : "Log in to like snippets"}
              >
                <Heart
                  className={cn("size-3.5", snippet.liked && "fill-current")}
                />
                {snippet.likes} likes
              </button>
            </div>
          </div>
          <CardAction>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleCopy}>
                <Copy className="size-4" />
                Copy
              </Button>
              {isOwner && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon-sm">
                      <EllipsisVertical className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => setShowDeleteDialog(true)}
                    >
                      <Trash2 className="size-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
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

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete snippet</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this snippet? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteSnippet.isPending}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
