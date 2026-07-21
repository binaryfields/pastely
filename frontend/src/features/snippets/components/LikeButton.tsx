import { Heart } from "lucide-react";
import { useAuth } from "@/features/auth/hooks";
import { cn } from "@/shared/lib/utils";
import { formatCount } from "@/shared/lib/format";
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
        "group inline-flex items-center gap-1.5 rounded-md transition-colors",
        isAuthenticated
          ? "cursor-pointer hover:text-like"
          : "cursor-not-allowed",
        snippet.liked && "text-like",
      )}
      onClick={() => toggleLike.mutate(snippet.id)}
      disabled={!isAuthenticated || toggleLike.isPending}
      aria-pressed={snippet.liked}
      title={isAuthenticated ? "Like this snippet" : "Log in to like snippets"}
    >
      <Heart
        className={cn(
          "size-3.5 transition-transform group-active:scale-125",
          snippet.liked && "fill-current",
        )}
      />
      {formatCount(snippet.likes, "like")}
    </button>
  );
}
