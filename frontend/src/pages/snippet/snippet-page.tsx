import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import { useState } from "react";
import { SnippetDetailView, useSeededLikeState, useSnippet } from "@/features/snippets";
import { isApiError } from "@/shared/api/errors";
import { ErrorState, PageState } from "@/shared/components/state";
import { useBreadcrumbs } from "@/shared/hooks/use-breadcrumbs";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";
import { useSession } from "@/shared/session/store";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { toast } from "@/shared/ui/sonner";
import { useRequireSignIn } from "../auth/use-require-sign-in";

/** /s/:id (PRD §5.1, §6.3). Loads the snippet and handles its states; the feature renders it. */
export function SnippetPage() {
  const { id } = useParams({ from: "/s/$id" });
  const navigate = useNavigate();
  const requireSignIn = useRequireSignIn();
  const session = useSession();
  const snippet = useSnippet(id);
  const likeState = useSeededLikeState(id, session !== null);
  const [gone, setGone] = useState(false);

  const data = snippet.data;
  const notFound = gone || isApiError(snippet.error, "notFound");
  useDocumentTitle(notFound ? "Not found" : data?.title);
  useBreadcrumbs(
    data
      ? [
          { label: `@${data.username}`, href: `/u/${encodeURIComponent(data.username)}` },
          { label: data.title },
        ]
      : [],
  );

  if (notFound) return <GoneState />;

  if (snippet.isError) {
    return <ErrorState variant="page" error={snippet.error} onRetry={() => void snippet.refetch()} />;
  }

  if (!data) {
    return (
      <main className="flex-1 px-4 py-10 sm:px-14" aria-busy="true">
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="mt-4 h-6 w-1/3" />
        <Skeleton className="mt-8 h-32 w-full rounded-2xl" />
        <Skeleton className="mt-12 h-80 w-full rounded-2xl" />
      </main>
    );
  }

  return (
    <SnippetDetailView
      snippet={data}
      signedIn={session !== null}
      isOwner={session?.user.username === data.username}
      likeStateLoading={likeState.isLoading}
      onDuplicate={() => void navigate({ to: "/new" })}
      onDeleted={({ alreadyGone }) => {
        toast.success(alreadyGone ? "This snippet is already gone." : "Snippet deleted.");
        void navigate({ to: "/u/$username", params: { username: data.username } });
      }}
      onRequireSignIn={requireSignIn}
      onGone={() => setGone(true)}
    />
  );
}

function GoneState() {
  return (
    <PageState
      icon={<Clock />}
      title="This snippet doesn't exist or has expired"
      actions={
        <>
          <Button asChild>
            <Link to="/">Explore snippets</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/new">Create a snippet</Link>
          </Button>
        </>
      }
    >
      Snippets on Pastely expire after the time their author chose.
    </PageState>
  );
}
