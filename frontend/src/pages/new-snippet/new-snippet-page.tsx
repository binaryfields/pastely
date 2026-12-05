import { Link, useBlocker, useNavigate } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useRef, useState } from "react";
import { CreateSnippetForm, loadDraft } from "@/features/snippets";
import { useBreadcrumbs } from "@/shared/hooks/use-breadcrumbs";
import { useCopy } from "@/shared/hooks/use-copy";
import { useDocumentTitle } from "@/shared/hooks/use-document-title";
import { useIsMobile } from "@/shared/hooks/use-media-query";
import { expiryDate, formatDate } from "@/shared/lib/format";
import { useSession } from "@/shared/session/store";
import { Button } from "@/shared/ui/button";
import { toast } from "@/shared/ui/sonner";
import { useRequireSignIn } from "../auth/use-require-sign-in";

/** /new (PRD §5.3). The route guard redirects anonymous visitors to sign-in. */
export function NewSnippetPage() {
  const navigate = useNavigate();
  const requireSignIn = useRequireSignIn();
  const session = useSession();
  const copy = useCopy();
  const [initial] = useState(loadDraft);
  const [dirty, setDirty] = useState(false);
  const isMobile = useIsMobile();
  // The page's own redirects (to the published snippet, or to sign-in when the session ended)
  // are never blocked; the draft is already saved for the second case (PRD C-8a).
  const leaving = useRef(false);

  useBlocker({
    shouldBlockFn: () => {
      if (!dirty || leaving.current) return false;
      return !window.confirm("Leave without publishing? Your draft stays saved in this tab.");
    },
    enableBeforeUnload: () => dirty && !leaving.current,
  });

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
    <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 pt-10 pb-16 max-sm:pt-0 sm:px-10">
      {isMobile ? (
        // Mobile (PRD C-17): Close, the title, and the draft status in one bar.
        <div className="border-hairline-soft -mx-4 mb-5 flex min-h-14 items-center gap-1 border-b pr-4 pl-1">
          <Button asChild variant="ghost" size="icon" aria-label="Close">
            <Link to="/">
              <X className="size-5" />
            </Link>
          </Button>
          <h1 className="flex-1 text-[17px] font-semibold">New snippet</h1>
          <span className="text-muted-foreground flex items-center gap-1.5 text-[13px]">
            <span
              aria-hidden="true"
              className={dirty ? "bg-online size-[7px] rounded-full" : "bg-input size-[7px] rounded-full"}
            />
            {dirty ? "Draft saved" : "Empty draft"}
          </span>
        </div>
      ) : (
        <>
          <h1 className="text-[40px] leading-[48px] font-semibold tracking-[-0.03em]">New snippet</h1>
          <p className="text-muted-foreground mt-2 mb-8">
            Snippets are public until they expire. Your draft is kept in this tab until you publish.
          </p>
        </>
      )}
      <CreateSnippetForm
        initial={initial}
        mySnippetsLink={mySnippets}
        onDirtyChange={setDirty}
        onRequireSignIn={(reason) => {
          leaving.current = true;
          requireSignIn(reason);
        }}
        onPublished={(snippet, expiresInDays) => {
          leaving.current = true;
          const url = `${window.location.origin}/s/${snippet.id}`;
          toast.success("Snippet published", {
            description: `Expires on ${formatDate(expiryDate(snippet.createdAt, expiresInDays))}.`,
            action: { label: "Copy link", onClick: () => void copy(url, "Link copied") },
          });
          void navigate({ to: "/s/$id", params: { id: snippet.id } });
        }}
      />
    </main>
  );
}
