import { Heart } from "lucide-react";
import { useAuth } from "@/features/auth/hooks";
import { cn } from "@/shared/lib/utils";
import { useToggleLike } from "../hooks";
import type { Snippet } from "../api";

interface LikeButtonProps {
  snippet: Snippet;
}

export function LikeButton({ snippet }: LikeButtonProps) {
  const { isAuthenticated } = useAuth();
  const toggleLike = useToggleLike();

  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center gap-1",
        isAuthenticated && "cursor-pointer",
        snippet.liked && "text-red-500",
      )}
      onClick={() => toggleLike.mutate(snippet.id)}
      disabled={!isAuthenticated || toggleLike.isPending}
      aria-pressed={snippet.liked}
      title={isAuthenticated ? undefined : "Log in to like snippets"}
    >
      <Heart className={cn("size-3.5", snippet.liked && "fill-current")} />
      {snippet.likes} likes
    </button>
  );
}
