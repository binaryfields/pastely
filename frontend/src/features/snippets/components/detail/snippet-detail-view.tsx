import { useState } from "react";
import { RailLayout } from "@/shared/components/rail-layout";
import { useCopy } from "@/shared/hooks/use-copy";
import { isMobileNow, useIsMobile } from "@/shared/hooks/use-media-query";
import { languageInfo } from "@/shared/lib/languages";
import { Button } from "@/shared/ui/button";
import { saveDraft } from "../../draft";
import type { SnippetDetail } from "../../model";
import { AuthorSidebar } from "./author-sidebar";
import { CodePanel } from "./code-panel";
import { DeleteDialog } from "./delete-dialog";
import { LikeToggle } from "./like-toggle";
import { SnippetHeader } from "./snippet-header";
import { SnippetToolbar } from "./snippet-toolbar";
import { StatStrip } from "./stat-strip";

interface SnippetDetailViewProps {
  snippet: SnippetDetail;
  signedIn: boolean;
  isOwner: boolean;
  /** The reader's like state is still loading; Like stays disabled until then (PRD R-15). */
  likeStateLoading: boolean;
  /** The snippet is saved as a draft; open the editor (PRD R-12). */
  onDuplicate: () => void;
  onDeleted: (result: { alreadyGone: boolean }) => void;
  onRequireSignIn: (reason?: "expired") => void;
  /** The snippet expired or was deleted while open. */
  onGone: () => void;
}

/**
 * The snippet page's content (PRD §5.1, §6.3): header, stats, code and the author's other snippets.
 * Phones get a toolbar, an action row and compact pieces (PRD R-14).
 */
export function SnippetDetailView({
  snippet,
  signedIn,
  isOwner,
  likeStateLoading,
  onDuplicate,
  onDeleted,
  onRequireSignIn,
  onGone,
}: SnippetDetailViewProps) {
  const isMobile = useIsMobile();
  const copy = useCopy();
  // Long lines are hard to read by scrolling sideways on a phone, so mobile starts wrapped (PRD R-14).
  const [wrap, setWrap] = useState(isMobileNow);
  // On phones, Delete lives in the toolbar menu, which opens the dialog from outside.
  const [deleteOpen, setDeleteOpen] = useState(false);
  const language = languageInfo(snippet.language);

  const duplicate = () => {
    saveDraft({ title: snippet.title, language: language.id, expiresInDays: 7, content: snippet.content });
    onDuplicate();
  };
  const like = (
    <LikeToggle
      snippet={snippet}
      signedIn={signedIn}
      onRequireSignIn={onRequireSignIn}
      onGone={onGone}
      stateLoading={likeStateLoading}
    />
  );
  const deleteDialog = isOwner && (
    <DeleteDialog
      snippetId={snippet.id}
      title={snippet.title}
      onRequireSignIn={onRequireSignIn}
      onDeleted={onDeleted}
      {...(isMobile ? { trigger: null, open: deleteOpen, onOpenChange: setDeleteOpen } : {})}
    />
  );

  return (
    <RailLayout
      rail={<AuthorSidebar username={snippet.username} currentId={snippet.id} />}
      railClassName="px-3.5 py-6 lg:w-[380px]"
      mainClassName={isMobile ? "pt-0" : "pt-10"}
    >
      {isMobile && (
        <SnippetToolbar
          snippet={snippet}
          language={language}
          onDuplicate={duplicate}
          onDelete={isOwner ? () => setDeleteOpen(true) : undefined}
        />
      )}
      <SnippetHeader
        snippet={snippet}
        language={language}
        wrap={wrap}
        onWrapChange={setWrap}
        likeControl={like}
        compact={isMobile}
      />
      {isMobile && (
        <div className="mt-4 flex gap-2">
          {like}
          <Button className="flex-1" onClick={() => copy(snippet.content)}>
            Copy code
          </Button>
        </div>
      )}
      <StatStrip snippet={snippet} compact={isMobile} />
      {!isMobile && <h2 className="mt-12 text-lg font-medium">Code</h2>}
      <CodePanel
        snippet={snippet}
        language={language}
        wrap={wrap}
        onWrapChange={setWrap}
        compact={isMobile}
        onDuplicate={duplicate}
        ownerActions={!isMobile && deleteDialog}
      />
      {isMobile && deleteDialog}
    </RailLayout>
  );
}
