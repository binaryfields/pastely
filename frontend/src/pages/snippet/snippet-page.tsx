import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams, useRouterState } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import { useState } from "react";
import {
  AuthorSidebar,
  CodePanel,
  DeleteDialog,
  LikeToggle,
  SnippetHeader,
  SnippetToolbar,
  StatStrip,
  saveDraft,
  snippetKeys,
  useSeededLikeState,
  useSnippet,
} from "@/features/snippets";
import { isApiError } from "@/shared/api/errors";
import { useBreadcrumbs } from "@/shared/hooks/use-breadcrumbs";
import { useCopy } from "@/shared/hooks/use-copy";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";
import { isMobileNow, useIsMobile } from "@/shared/hooks/use-media-query";
import { languageInfo } from "@/shared/lib/languages";
import { cn } from "@/shared/lib/utils";
import { useSession } from "@/shared/session/store";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { toast } from "@/shared/ui/sonner";
import { ErrorState, PageState } from "@/shared/ui/state";

/** /s/:id (PRD §5.1, §6.3). */
export function SnippetPage() {
  const { id } = useParams({ from: "/s/$id" });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const href = useRouterState({ select: (state) => state.location.href });
  const session = useSession();
  const snippet = useSnippet(id);
  const likeState = useSeededLikeState(id, session !== null);
  const isMobile = useIsMobile();
  const copy = useCopy();
  // Long lines are hard to read by scrolling sideways on a phone, so mobile starts wrapped (PRD R-14).
  const [wrap, setWrap] = useState(isMobileNow);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [gone, setGone] = useState(false);

  const data = snippet.data;
  useDocumentTitle(gone || isApiError(snippet.error, "notFound") ? "Not found" : data?.title);
  useBreadcrumbs(
    data
      ? [
          { label: `@${data.username}`, href: `/u/${encodeURIComponent(data.username)}` },
          { label: data.title },
        ]
      : [],
  );

  const requireSignIn = (reason?: "expired") =>
    void navigate({ to: "/login", search: { next: href, reason } });

  if (gone || isApiError(snippet.error, "notFound")) return <GoneState />;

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

  const language = languageInfo(data.language);
  const isOwner = session?.user.username === data.username;
  const duplicate = () => {
    saveDraft({ title: data.title, language: language.id, expiresInDays: 7, content: data.content });
    void navigate({ to: "/new" });
  };
  const deleteDialog = (props: {
    trigger?: null;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
  }) => (
    <DeleteDialog
      snippetId={data.id}
      title={data.title}
      onRequireSignIn={requireSignIn}
      onDeleted={({ alreadyGone }) => {
        queryClient.removeQueries({ queryKey: snippetKeys.detail(data.id) });
        toast.success(alreadyGone ? "This snippet is already gone." : "Snippet deleted.");
        void navigate({ to: "/u/$username", params: { username: data.username } });
      }}
      {...props}
    />
  );
  const like = (
    <LikeToggle
      snippet={data}
      signedIn={session !== null}
      onRequireSignIn={requireSignIn}
      onGone={() => setGone(true)}
      stateLoading={likeState.isLoading}
    />
  );

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <aside className="border-hairline-soft order-2 border-t px-3.5 py-6 lg:order-1 lg:w-[380px] lg:shrink-0 lg:border-t-0 lg:border-r">
        <AuthorSidebar username={data.username} currentId={data.id} />
      </aside>
      <main
        className={cn(
          "order-1 min-w-0 flex-1 px-4 pb-14 sm:px-10 lg:order-2 lg:px-14",
          isMobile ? "pt-0" : "pt-10",
        )}
      >
        {isMobile && (
          <SnippetToolbar
            snippet={data}
            language={language}
            onDuplicate={duplicate}
            onDelete={isOwner ? () => setDeleteOpen(true) : undefined}
          />
        )}
        <SnippetHeader
          snippet={data}
          language={language}
          wrap={wrap}
          onWrapChange={setWrap}
          likeControl={like}
          compact={isMobile}
        />
        {isMobile && (
          <div className="mt-4 flex gap-2">
            {like}
            <Button className="flex-1" onClick={() => copy(data.content)}>
              Copy code
            </Button>
          </div>
        )}
        <StatStrip snippet={data} compact={isMobile} />
        {!isMobile && <h2 className="mt-12 text-lg font-medium">Code</h2>}
        <CodePanel
          snippet={data}
          language={language}
          wrap={wrap}
          onWrapChange={setWrap}
          compact={isMobile}
          onDuplicate={duplicate}
          ownerActions={isOwner && deleteDialog({})}
        />
        {isMobile &&
          isOwner &&
          deleteDialog({ trigger: null, open: deleteOpen, onOpenChange: setDeleteOpen })}
      </main>
    </div>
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
