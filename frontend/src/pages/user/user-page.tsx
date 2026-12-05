import { Link, useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { useRef } from "react";
import {
  AuthorAvatar,
  DEFAULT_PAGE_SIZE,
  DeleteDialog,
  PageSizeControl,
  Pagination,
  SnippetTimeline,
  SortControls,
  type SortKey,
  useSnippetList,
} from "@/features/snippets";
import { useBreadcrumbs } from "@/shared/hooks/use-breadcrumbs";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";
import { useIsDesktop, useIsMobile } from "@/shared/hooks/use-media-query";
import { formatCount } from "@/shared/lib/format";
import { useSession } from "@/shared/session/store";
import { Button } from "@/shared/ui/button";
import { toast } from "@/shared/ui/sonner";
import { EmptyState, ErrorState } from "@/shared/ui/state";
import { ListLayout } from "../explore/list-layout";
import { ListSkeleton } from "../explore/list-states";

/** /u/:username (PRD D-5, D-8). */
export function UserPage() {
  const { username } = useParams({ from: "/u/$username" });
  const search = useSearch({ from: "/u/$username" });
  const navigate = useNavigate({ from: "/u/$username" });
  const session = useSession();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isMe = session?.user.username === username;
  const sort: SortKey = search.sort ?? "date";
  const reverse = search.reverse ?? false;
  const page = search.page ?? 1;
  const list = useSnippetList({ username, sort, reverse, page, pageSize: search.size ?? DEFAULT_PAGE_SIZE });

  useDocumentTitle(isMe ? "Your snippets" : `@${username}`);
  useBreadcrumbs([{ label: `@${username}` }]);

  const isMobile = useIsMobile();
  const isDesktop = useIsDesktop();
  const changeSort = (next: { sort: SortKey; reverse: boolean }) =>
    navigate({
      search: {
        size: search.size,
        sort: next.sort === "date" ? undefined : next.sort,
        reverse: next.reverse || undefined,
      },
    });
  const chips = <SortControls variant="chips" sort={sort} reverse={reverse} onChange={changeSort} />;
  const controls = (
    <div>
      <SortControls sort={sort} reverse={reverse} onChange={changeSort} />
      <PageSizeControl
        value={search.size ?? DEFAULT_PAGE_SIZE}
        onChange={(size) =>
          void navigate({
            search: (prev) => ({ ...prev, size: size === 20 ? undefined : size, page: undefined }),
          })
        }
      />
    </div>
  );
  const grouped = sort === "date";

  return (
    <ListLayout rail={isDesktop ? controls : null}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <AuthorAvatar username={username} className="size-11 text-lg" />
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-[40px] leading-[48px] font-semibold tracking-[-0.03em] outline-none"
        >
          {isMe ? "Your snippets" : `@${username}`}
        </h1>
        {list.data && list.data.total > 0 && (
          <span className="text-muted-foreground font-mono">{formatCount(list.data.total)} snippets</span>
        )}
      </div>

      {!isDesktop && <div className="mt-6">{isMobile ? chips : controls}</div>}

      {list.isPending && <ListSkeleton />}
      {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}
      {list.data && list.data.items.length === 0 && page > 1 && (
        <EmptyState
          title="No snippets on this page"
          actions={
            <Button asChild variant="outline">
              <Link
                to="/u/$username"
                params={{ username }}
                search={{ sort: search.sort, reverse: search.reverse, size: search.size }}
              >
                Go to page 1
              </Link>
            </Button>
          }
        >
          There {list.data.pageCount === 1 ? "is 1 page" : `are ${list.data.pageCount} pages`}. Snippets may
          have expired since this link was made.
        </EmptyState>
      )}
      {list.data &&
        list.data.items.length === 0 &&
        page <= 1 &&
        (isMe ? (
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
        ))}
      {list.data && list.data.items.length > 0 && (
        <div aria-busy={list.isPlaceholderData} className={list.isPlaceholderData ? "opacity-60" : undefined}>
          <SnippetTimeline
            items={list.data.items}
            grouped={grouped}
            renderActions={
              isMe
                ? (snippet) => (
                    <DeleteDialog
                      snippetId={snippet.id}
                      title={snippet.title}
                      trigger={
                        <Button variant="ghost" size="icon" aria-label={`Delete ${snippet.title}`}>
                          <Trash2 className="text-muted-foreground size-[18px]" />
                        </Button>
                      }
                      onRequireSignIn={(reason) =>
                        void navigate({ to: "/login", search: { next: window.location.pathname, reason } })
                      }
                      onDeleted={({ alreadyGone }) => {
                        toast.success(alreadyGone ? "This snippet is already gone." : "Snippet deleted.");
                        // Deleting the last row of a later page would leave it empty (PRD D-10).
                        if (list.data?.items.length === 1 && page > 1) {
                          void navigate({
                            search: (prev) => ({ ...prev, page: page - 1 > 1 ? page - 1 : undefined }),
                          });
                        }
                      }}
                    />
                  )
                : undefined
            }
          />
          <Pagination
            page={page}
            pageCount={list.data.pageCount}
            newestFirst={grouped && !reverse}
            onPageChange={(next) => {
              void navigate({ search: (prev) => ({ ...prev, page: next > 1 ? next : undefined }) });
              window.scrollTo({ top: 0 });
              headingRef.current?.focus();
            }}
          />
        </div>
      )}
    </ListLayout>
  );
}
