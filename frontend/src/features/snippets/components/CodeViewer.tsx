import { useState } from "react";
import { Check, Copy, Download, ExternalLink, WrapText } from "lucide-react";
import { toast } from "sonner";
import { CodeBlock } from "./CodeBlock";
import { LanguageBadge } from "./LanguageBadge";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";
import { snippetFilename } from "@/shared/lib/languages";

interface CodeViewerProps {
  title: string;
  code: string;
  language?: string;
}

/** A snippet rendered as a little editor window: filename tab + toolbar + code. */
export function CodeViewer({ title, code, language }: CodeViewerProps) {
  const [wrap, setWrap] = useState(false);
  const [copied, setCopied] = useState(false);
  const filename = snippetFilename(title, language);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    toast.success("Code copied to clipboard");
    window.setTimeout(() => setCopied(false), 1500);
  };

  const handleRaw = () => {
    const url = URL.createObjectURL(new Blob([code], { type: "text/plain" }));
    window.open(url, "_blank", "noopener,noreferrer");
    // Revoke after the tab has had a chance to load.
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  const handleDownload = () => {
    const url = URL.createObjectURL(new Blob([code], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="code-surface overflow-hidden rounded-xl border bg-card shadow-sm">
      {/* Toolbar: filename + language on the left, actions on the right */}
      <div className="flex items-center justify-between gap-3 border-b bg-muted/30 px-3 py-2">
        <div className="flex min-w-0 items-center gap-3">
          <span className="truncate font-mono text-xs text-foreground/80">
            {filename}
          </span>
          <LanguageBadge
            language={language}
            className="hidden shrink-0 sm:flex"
          />
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setWrap((w) => !w)}
            aria-pressed={wrap}
            title={wrap ? "Disable wrap" : "Wrap lines"}
            className={cn(wrap && "text-primary")}
          >
            <WrapText className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleRaw}
            title="View raw"
          >
            <ExternalLink className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleDownload}
            title={`Download ${filename}`}
          >
            <Download className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="gap-1.5"
          >
            {copied ? (
              <Check className="size-4 text-primary" />
            ) : (
              <Copy className="size-4" />
            )}
            <span className="hidden sm:inline">
              {copied ? "Copied" : "Copy"}
            </span>
          </Button>
        </div>
      </div>

      <CodeBlock code={code} language={language} wrap={wrap} className="py-4" />
    </div>
  );
}
