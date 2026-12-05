import { Heart } from "lucide-react";
import { describeError, isApiError } from "@/shared/api/errors";
import { useOnline } from "@/shared/hooks/use-online";
import { toast } from "@/shared/ui/sonner";
import { Toggle } from "@/shared/ui/toggle";
import type { SnippetDetail } from "../../model";
import { useToggleLike } from "../../queries";

interface LikeToggleProps {
  snippet: SnippetDetail;
  signedIn: boolean;
  /** Called for anonymous users and when the session has expired (PRD R-6, A-8). */
  onRequireSignIn: (reason?: "expired") => void;
  /** Called when the snippet has expired meanwhile (404). */
  onGone: () => void;
  /** True while the reader's like state is still loading (PRD R-15). */
  stateLoading?: boolean;
}

/** The pink like toggle with an optimistic update (PRD §7.5). Disabled while a request is in flight. */
export function LikeToggle({
  snippet,
  signedIn,
  onRequireSignIn,
  onGone,
  stateLoading = false,
}: LikeToggleProps) {
  const mutation = useToggleLike(snippet.id);
  const online = useOnline();

  return (
    <Toggle
      variant="like"
      pressed={snippet.liked}
      disabled={mutation.isPending || !online || stateLoading}
      aria-busy={stateLoading || undefined}
      onPressedChange={() => {
        if (!signedIn) {
          onRequireSignIn();
          return;
        }
        mutation.mutate(undefined, {
          onError: (error) => {
            if (isApiError(error, "unauthorized")) onRequireSignIn("expired");
            else if (isApiError(error, "notFound")) onGone();
            else toast.error(describeError(error));
          },
        });
      }}
    >
      <Heart className={snippet.liked ? "fill-current" : undefined} />
      {snippet.liked ? "Liked" : "Like"}{" "}
      {/* The visible text is the accessible name (WCAG 2.5.3); "likes" adds context for screen readers. */}
      <span className="font-mono text-[13px] tabular-nums opacity-80">{snippet.likes}</span>{" "}
      <span className="sr-only">likes</span>
    </Toggle>
  );
}
