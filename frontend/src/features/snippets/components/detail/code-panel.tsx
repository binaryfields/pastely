import { useId } from "react";
import { CodeView } from "@/shared/code/code-view";
import { useCopy } from "@/shared/hooks/use-copy";
import { canonicalUrl, canShare, share } from "@/shared/lib/browser";
import type { Language } from "@/shared/lib/languages";
import { Button } from "@/shared/ui/button";
import { Switch } from "@/shared/ui/switch";
import { downloadSnippet, fileName } from "../../actions";
import type { SnippetDetail } from "../../model";

interface CodePanelProps {
  snippet: SnippetDetail;
  language: Language;
  wrap: boolean;
  onDuplicate: () => void;
  /** Rendered after the other actions for the owner (PRD R-7). */
  ownerActions?: React.ReactNode;
  /**
   * Mobile (PRD R-14): the actions move to the page's toolbar and action row, and the panel header
   * holds the Wrap switch instead.
   */
  compact?: boolean;
  onWrapChange?: (wrap: boolean) => void;
}

export function CodePanel({
  snippet,
  language,
  wrap,
  onDuplicate,
  ownerActions,
  compact,
  onWrapChange,
}: CodePanelProps) {
  const copy = useCopy();
  const wrapId = useId();
  return (
    <section
      aria-label="Snippet content"
      className="border-border bg-card mt-4 overflow-hidden rounded-2xl border"
    >
      {compact ? (
        <div className="border-hairline-soft text-muted-foreground flex min-h-11 items-center gap-2 border-b pr-1 pl-3.5 text-[13px]">
          <span className="text-foreground min-w-0 flex-1 truncate font-mono">
            {fileName(snippet.title, language)}
          </span>
          <label htmlFor={wrapId}>Wrap</label>
          <span className="flex h-11 w-[52px] items-center justify-center">
            <Switch id={wrapId} checked={wrap} onCheckedChange={onWrapChange} />
          </span>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4 pr-4 pl-6">
          <span className="font-medium">{fileName(snippet.title, language)}</span>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button onClick={() => copy(snippet.content)}>Copy</Button>
            {canShare() ? (
              <Button variant="outline" onClick={() => void share(snippet.title, canonicalUrl())}>
                Share
              </Button>
            ) : (
              <Button variant="outline" onClick={() => copy(canonicalUrl(), "Link copied")}>
                Copy link
              </Button>
            )}
            <Button variant="outline" onClick={() => downloadSnippet(snippet, language)}>
              Download
            </Button>
            <Button variant="outline" onClick={onDuplicate}>
              Duplicate
            </Button>
            {ownerActions}
          </div>
        </div>
      )}
      <CodeView
        code={snippet.content}
        grammar={language.shiki}
        wrap={wrap}
        anchors
        className={compact ? "pb-3 text-[12.5px] leading-[21px]" : "pb-4"}
      />
    </section>
  );
}
