import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CornerDownLeft } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { formatBytes } from "@/shared/lib/format";
import { saveDraft } from "../draft";

const PLACEHOLDER = `// Paste or type your code here…
function share(code) {
  return pastely.link(code);
}`;

export function HomeHero() {
  const navigate = useNavigate();
  const [content, setContent] = useState("");

  const bytes = new Blob([content]).size;
  const tooLarge = bytes > 65536;

  const handleContinue = () => {
    if (content.trim()) saveDraft({ content });
    navigate("/create");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleContinue();
    }
  };

  return (
    <section className="mx-auto max-w-3xl pt-6 pb-10 text-center sm:pt-10">
      <p className="font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase">
        Paste · Highlight · Share
      </p>
      <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl">
        Share code.{" "}
        <span className="relative whitespace-nowrap">
          <span
            aria-hidden
            className="absolute inset-x-[-0.15em] top-[0.68em] bottom-[0.08em] -z-10 -rotate-1 rounded-[0.1em] bg-primary/45 dark:bg-primary/70"
          />
          Get a link.
        </span>
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-pretty text-muted-foreground">
        Drop in a snippet, get beautiful syntax highlighting, and hand anyone a
        clean link. No ceremony.
      </p>

      {/* Quick-paste: the hero's live moment — start pasting immediately. */}
      <div className="mt-8 overflow-hidden rounded-2xl border bg-card text-left shadow-sm ring-1 ring-black/[0.02] dark:ring-white/[0.02]">
        <div className="flex items-center gap-2 border-b bg-muted/30 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-primary/70" />
          <span className="font-mono text-xs text-muted-foreground">
            untitled — quick paste
          </span>
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          placeholder={PLACEHOLDER}
          className="block h-44 w-full resize-none bg-transparent px-4 py-3 font-mono text-sm leading-relaxed outline-none placeholder:text-muted-foreground/60"
        />
        <div className="flex items-center justify-between gap-3 border-t bg-muted/20 px-4 py-2.5">
          <span
            className={
              "font-mono text-xs " +
              (tooLarge ? "text-destructive" : "text-muted-foreground")
            }
          >
            {tooLarge ? "Over 64 KB limit" : formatBytes(bytes)}
          </span>
          <Button size="sm" onClick={handleContinue} disabled={tooLarge}>
            Continue
            <span className="ml-1 hidden items-center gap-0.5 font-mono text-[0.7rem] opacity-70 sm:inline-flex">
              <CornerDownLeft className="size-3" />
            </span>
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
      <p className="mt-3 font-mono text-xs text-muted-foreground">
        Press <kbd className="rounded bg-muted px-1.5 py-0.5">⌘</kbd>{" "}
        <kbd className="rounded bg-muted px-1.5 py-0.5">↵</kbd> to continue
      </p>
    </section>
  );
}
