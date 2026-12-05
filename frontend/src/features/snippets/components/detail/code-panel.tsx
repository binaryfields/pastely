import { CodeView } from "@/shared/code/code-view";
import { useCopy } from "@/shared/hooks/use-copy";
import type { Language } from "@/shared/lib/languages";
import { slugify } from "@/shared/lib/text";
import { Button } from "@/shared/ui/button";
import type { SnippetDetail } from "../../model";

interface CodePanelProps {
  snippet: SnippetDetail;
  language: Language;
  wrap: boolean;
  onDuplicate: () => void;
  /** Rendered after the other actions for the owner (PRD R-7). */
  ownerActions?: React.ReactNode;
}

function download(snippet: SnippetDetail, language: Language) {
  const blob = new Blob([snippet.content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${slugify(snippet.title)}.${language.ext}`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function CodePanel({ snippet, language, wrap, onDuplicate, ownerActions }: CodePanelProps) {
  const copy = useCopy();
  return (
    <section
      aria-label="Snippet content"
      className="border-border bg-card mt-4 overflow-hidden rounded-2xl border"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4 pr-4 pl-6">
        <span className="font-medium">
          {slugify(snippet.title)}.{language.ext}
        </span>
        <div className="ml-auto flex flex-wrap gap-2">
          <Button onClick={() => copy(snippet.content)}>Copy</Button>
          <Button
            variant="outline"
            onClick={() => copy(window.location.href.split("#")[0] ?? "", "Link copied")}
          >
            Copy link
          </Button>
          <Button variant="outline" onClick={() => download(snippet, language)}>
            Download
          </Button>
          <Button variant="outline" onClick={onDuplicate}>
            Duplicate
          </Button>
          {ownerActions}
        </div>
      </div>
      <CodeView code={snippet.content} grammar={language.shiki} wrap={wrap} className="pb-4" />
    </section>
  );
}
