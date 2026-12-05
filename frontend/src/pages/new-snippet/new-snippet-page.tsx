import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { CreateSnippetForm, loadDraft } from "@/features/snippets";
import { useBreadcrumbs } from "@/shared/hooks/use-breadcrumbs";
import { useCopy } from "@/shared/hooks/use-copy";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";
import { useSession } from "@/shared/session/store";
import { toast } from "@/shared/ui/sonner";

/** /new (PRD §5.3). The route guard redirects anonymous visitors to sign-in. */
export function NewSnippetPage() {
  const navigate = useNavigate();
  const session = useSession();
  const copy = useCopy();
  const [initial] = useState(loadDraft);

  useDocumentTitle("New snippet");
  useBreadcrumbs([{ label: "new" }]);

  const mySnippets = session ? (
    <Link to="/u/$username" params={{ username: session.user.username }}>
      My snippets
    </Link>
  ) : (
    "My snippets"
  );

  return (
    <main className="mx-auto w-full max-w-[960px] flex-1 px-4 pt-10 pb-16 sm:px-10">
      <h1 className="text-[40px] leading-[48px] font-semibold tracking-[-0.03em]">New snippet</h1>
      <p className="text-muted-foreground mt-2 mb-8">
        Snippets are public until they expire. Your draft is kept in this tab until you publish.
      </p>
      <CreateSnippetForm
        initial={initial}
        mySnippetsLink={mySnippets}
        onSessionExpired={() => void navigate({ to: "/login", search: { next: "/new" } })}
        onPublished={(snippet) => {
          const url = `${window.location.origin}/s/${snippet.id}`;
          toast.success("Snippet published", {
            action: { label: "Copy link", onClick: () => void copy(url, "Link copied") },
          });
          void navigate({ to: "/s/$id", params: { id: snippet.id } });
        }}
      />
    </main>
  );
}
