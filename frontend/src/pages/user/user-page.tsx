import { Link, useParams } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { DeleteDialog } from "@/features/snippets";
import { Avatar } from "@/shared/components/avatar";
import { EmptyState } from "@/shared/components/state";
import { useBreadcrumbs } from "@/shared/hooks/use-breadcrumbs";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";
import { formatQuantity } from "@/shared/lib/format";
import { useSession } from "@/shared/session/store";
import { Button } from "@/shared/ui/button";
import { toast } from "@/shared/ui/sonner";
import { useRequireSignIn } from "../auth/use-require-sign-in";
import { SnippetListView } from "../list/snippet-list-view";
import { useListRoute } from "../list/use-list-route";

/** /u/:username (PRD D-5, D-8). */
export function UserPage() {
  const { username } = useParams({ from: "/u/$username" });
  const requireSignIn = useRequireSignIn();
  const session = useSession();
  const route = useListRoute("/u/$username", username);
  const isMe = session?.user.username === username;
  const total = route.list.data?.total ?? 0;

  useDocumentTitle(isMe ? "Your snippets" : `@${username}`);
  useBreadcrumbs([{ label: `@${username}` }]);

  return (
    <SnippetListView
      route={route}
      header={
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Avatar name={username} className="size-11 text-lg" />
          <h1
            ref={route.headingRef}
            tabIndex={-1}
            className="text-[40px] leading-[48px] font-semibold tracking-[-0.03em] outline-none"
          >
            {isMe ? "Your snippets" : `@${username}`}
          </h1>
          {total > 0 && (
            <span className="text-muted-foreground font-mono">{formatQuantity(total, "snippet")}</span>
          )}
        </div>
      }
      empty={
        isMe ? (
          <EmptyState
            title="You haven't published anything yet"
            actions={
              <Button asChild variant="outline">
                <Link to="/new">+ New snippet</Link>
              </Button>
            }
          >
            Snippets stay public until they expire, from 1 day to 1 year.
          </EmptyState>
        ) : (
          <EmptyState title={`No snippets from @${username} yet`}>
            Usernames are case-sensitive, so check the capitalization.
          </EmptyState>
        )
      }
      renderActions={
        isMe
          ? (snippet, row) => (
              <DeleteDialog
                snippetId={snippet.id}
                title={snippet.title}
                trigger={
                  <Button variant="ghost" size="icon" aria-label={`Delete ${snippet.title}`}>
                    <Trash2 className="text-muted-foreground size-[18px]" />
                  </Button>
                }
                onRequireSignIn={requireSignIn}
                onDeleted={({ alreadyGone }) => {
                  toast.success(alreadyGone ? "This snippet is already gone." : "Snippet deleted.");
                  row.removed();
                }}
              />
            )
          : undefined
      }
    />
  );
}
