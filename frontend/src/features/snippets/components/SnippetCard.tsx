import { Link } from "react-router-dom";
import { Eye, Heart } from "lucide-react";
import { CodeBlock } from "./CodeBlock";
import { LanguageBadge } from "./LanguageBadge";
import { formatBytes, formatDate } from "@/shared/lib/format";
import {
  SNIPPET_PREVIEW_MAX_BYTES,
  type Snippet,
} from "@/features/snippets/api";

interface SnippetCardProps {
  snippet: Snippet;
}

// How many lines to render into the preview. The visible area is a fixed height
// (see below); this just caps how much we hand to the highlighter.
const PREVIEW_LINES = 12;
// Lines that comfortably fit the fixed preview height — more than this overflows
// and gets the bottom fade.
const VISIBLE_LINES = 8;

export function SnippetCard({ snippet }: SnippetCardProps) {
  // Drop leading blank lines so the preview opens on real code, not whitespace.
  const body = snippet.content.replace(/^(?:[ \t]*\n)+/, "");
  const lines = body.split("\n");
  const preview = lines.slice(0, PREVIEW_LINES).join("\n");
  const overflows =
    lines.length > VISIBLE_LINES ||
    snippet.content.length >= SNIPPET_PREVIEW_MAX_BYTES;

  return (
    <Link
      to={`/snippets/${snippet.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md focus-visible:border-primary/60 focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none"
    >
      {/* File header: title + language identity */}
      <div className="flex items-center justify-between gap-3 border-b bg-muted/30 px-4 py-2.5">
        <h3 className="truncate font-display text-sm font-semibold tracking-tight">
          {snippet.title}
        </h3>
        <LanguageBadge language={snippet.language} className="shrink-0" />
      </div>

      {/* Fixed-height code preview so every card is the same size. Fades on the
          right (long lines) and bottom (tall files) keep truncation graceful. */}
      <div className="relative h-44 overflow-hidden">
        <CodeBlock
          code={preview}
          language={snippet.language}
          scrollX={false}
          className="text-[0.78rem]"
        />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-card to-transparent" />
        {overflows && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-card to-transparent" />
        )}
      </div>

      {/* Meta footer, typed like an editor status bar */}
      <div className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t px-4 py-2.5 font-mono text-[0.7rem] text-muted-foreground">
        <span className="text-foreground/70">{snippet.username}</span>
        <span aria-hidden>·</span>
        <span>{formatDate(snippet.created_at)}</span>
        {snippet.views > 0 && (
          <>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1">
              <Eye className="size-3" />
              {snippet.views}
            </span>
          </>
        )}
        {snippet.likes > 0 && (
          <>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1">
              <Heart className="size-3" />
              {snippet.likes}
            </span>
          </>
        )}
        <span className="ml-auto tabular-nums">{formatBytes(snippet.size)}</span>
      </div>
    </Link>
  );
}
