import { Link, useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useRef } from "react";
import {
  AuthorAvatar,
  DEFAULT_PAGE_SIZE,
  Pagination,
  SnippetTimeline,
  SortControls,
  type SortKey,
  useSnippetList,
} from "@/features/snippets";
import { useBreadcrumbs } from "@/shared/hooks/use-breadcrumbs";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";
import { formatCount } from "@/shared/lib/format";
import { useSession } from "@/shared/session/store";
import { ListLayout } from "../explore/list-layout";
import { ListEmpty, ListError, ListSkeleton } from "../explore/list-states";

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
  const list = useSnippetList({ username, sort, reverse, page, pageSize: DEFAULT_PAGE_SIZE });

  useDocumentTitle(isMe ? "Your snippets" : `@${username}`);
  useBreadcrumbs([{ label: `@${username}` }]);

  const controls = (
    <SortControls
      sort={sort}
      reverse={reverse}
      onChange={(next) =>
        navigate({
          search: { sort: next.sort === "date" ? undefined : next.sort, reverse: next.reverse || undefined },
        })
      }
    />
  );
  const grouped = sort === "date";

  return (
    <ListLayout rail={<div className="max-lg:hidden">{controls}</div>}>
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

      <div className="mt-6 lg:hidden">{controls}</div>

      {list.isPending && <ListSkeleton />}
      {list.isError && <ListError error={list.error} onRetry={() => void list.refetch()} />}
      {list.data && list.data.items.length === 0 && page > 1 && (
        <ListEmpty title="No snippets on this page">
          <Link
            to="/u/$username"
            params={{ username }}
            search={{ sort: search.sort, reverse: search.reverse }}
          >
            Go to page 1
          </Link>
        </ListEmpty>
      )}
      {list.data &&
        list.data.items.length === 0 &&
        page <= 1 &&
        (isMe ? (
          <ListEmpty title="You haven't published anything yet">
            <Link to="/new">Paste your first snippet</Link>
          </ListEmpty>
        ) : (
          <ListEmpty title={`No snippets from @${username} yet`}>Usernames are case-sensitive.</ListEmpty>
        ))}
      {list.data && list.data.items.length > 0 && (
        <div aria-busy={list.isPlaceholderData} className={list.isPlaceholderData ? "opacity-60" : undefined}>
          <SnippetTimeline items={list.data.items} grouped={grouped} />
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
