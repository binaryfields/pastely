import { Link, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { AuthorSidebar, CodePanel, SnippetHeader, StatStrip, useSnippet } from "@/features/snippets";
import { describeError, isApiError } from "@/shared/api/errors";
import { useBreadcrumbs } from "@/shared/hooks/use-breadcrumbs";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";
import { languageInfo } from "@/shared/lib/languages";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";

/** /s/:id (PRD §5.1, §6.3), read-only until accounts and writing land. */
export function SnippetPage() {
  const { id } = useParams({ from: "/s/$id" });
  const snippet = useSnippet(id);
  const [wrap, setWrap] = useState(false);

  const data = snippet.data;
  const notFound = isApiError(snippet.error, "notFound");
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
    return (
      <main className="mx-auto flex max-w-lg flex-1 flex-col items-start justify-center gap-4 px-6 py-16">
        <h1 className="text-3xl font-semibold">Couldn't load this snippet</h1>
        <p className="text-muted-foreground">{describeError(snippet.error)}</p>
        <Button onClick={() => void snippet.refetch()}>Retry</Button>
      </main>
    );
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

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <aside className="border-hairline-soft order-2 border-t px-3.5 py-6 lg:order-1 lg:w-[380px] lg:shrink-0 lg:border-t-0 lg:border-r">
        <AuthorSidebar username={data.username} currentId={data.id} />
      </aside>
      <main className="order-1 min-w-0 flex-1 px-4 pt-10 pb-14 sm:px-10 lg:order-2 lg:px-14">
        <SnippetHeader
          snippet={data}
          language={language}
          wrap={wrap}
          onWrapChange={setWrap}
          likeControl={null}
        />
        <StatStrip snippet={data} />
        <h2 className="mt-12 text-lg font-medium">Code</h2>
        <CodePanel snippet={data} language={language} wrap={wrap} />
      </main>
    </div>
  );
}

function GoneState() {
  return (
    <main className="mx-auto flex max-w-lg flex-1 flex-col items-start justify-center gap-4 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">This snippet doesn't exist or has expired</h1>
      <p className="text-muted-foreground">Snippets on Pastely expire after the time their author chose.</p>
      <Button asChild>
        <Link to="/">Explore snippets</Link>
      </Button>
    </main>
  );
}
