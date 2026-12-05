import { useEffect, useMemo, useState } from "react";
import { withoutTrailingNewline } from "@/shared/lib/text";
import { cn } from "@/shared/lib/utils";
import { useThemeMode } from "@/shared/theme/theme";
import type { HighlightToken } from "./highlighter";

/** Above these limits the block stays plain text to keep the main thread responsive (PRD §7.6). */
const MAX_HIGHLIGHT_CHARS = 200_000;
const MAX_HIGHLIGHT_LINES = 5_000;

interface CodeViewProps {
  code: string;
  /** Shiki grammar id, or null for plain text. */
  grammar: string | null;
  wrap?: boolean;
  className?: string;
  /** Line anchors: clicking a number sets #L12 and highlights the line; such URLs scroll to it (PRD R-9). */
  anchors?: boolean;
}

function lineFromHash(): number | null {
  const match = /^#L(\d+)$/.exec(window.location.hash);
  return match ? Number(match[1]) : null;
}

/**
 * Renders code as escaped plain text immediately, then swaps in highlighted tokens once the grammar
 * loads. Tokens render as React text nodes, never as HTML. Line numbers sit in a separate column
 * that selection skips.
 */
export function CodeView({
  code: rawCode,
  grammar,
  wrap = false,
  className,
  anchors = false,
}: CodeViewProps) {
  const code = withoutTrailingNewline(rawCode);
  const lines = useMemo(() => code.split("\n"), [code]);
  const tooLarge = code.length > MAX_HIGHLIGHT_CHARS || lines.length > MAX_HIGHLIGHT_LINES;
  const [tokens, setTokens] = useState<HighlightToken[][] | null>(null);
  const mode = useThemeMode();
  const [selected, setSelected] = useState<number | null>(() => (anchors ? lineFromHash() : null));

  useEffect(() => {
    if (!anchors) return;
    const line = lineFromHash();
    if (line)
      requestAnimationFrame(() => document.getElementById(`L${line}`)?.scrollIntoView({ block: "center" }));
    const onHashChange = () => setSelected(lineFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [anchors]);

  function selectLine(line: number) {
    // Replace, not push: line selection should not add history entries. The router's state is kept.
    window.history.replaceState(window.history.state, "", `#L${line}`);
    setSelected(line);
  }

  useEffect(() => {
    setTokens(null);
    if (tooLarge || grammar === null) return;
    let cancelled = false;
    // Shiki loads only when a snippet is shown, never in the initial bundle (PRD §8).
    import("./highlighter")
      .then(({ highlight }) => highlight(code, grammar, mode))
      .then((result) => {
        if (!cancelled) setTokens(result);
      })
      .catch(() => {
        // Highlighting is an enhancement; plain text stays on failure.
      });
    return () => {
      cancelled = true;
    };
  }, [code, grammar, tooLarge, mode]);

  const gutterWidth = `calc(${String(lines.length).length}ch + 2.25rem)`;

  return (
    <div className={cn("font-mono text-[14px] leading-6", className)}>
      {tooLarge && (
        <p className="text-muted-foreground px-6 pb-2 font-sans text-sm">
          This snippet is large, so it's shown without highlighting.
        </p>
      )}
      <div className={cn("py-2", !wrap && "overflow-x-auto")}>
        <div className={cn("min-w-full", !wrap && "w-max")}>
          {lines.map((line, index) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional and never reorder
              key={index}
              id={anchors ? `L${index + 1}` : undefined}
              className={cn("flex min-h-6", selected === index + 1 && "bg-row-open")}
            >
              {anchors ? (
                <a
                  href={`#L${index + 1}`}
                  tabIndex={-1}
                  onClick={(event) => {
                    event.preventDefault();
                    selectLine(index + 1);
                  }}
                  className={cn(
                    "hover:text-foreground shrink-0 pr-5 text-right no-underline select-none",
                    selected === index + 1 ? "text-brand" : "text-tertiary",
                  )}
                  style={{ width: gutterWidth }}
                >
                  {index + 1}
                </a>
              ) : (
                <span
                  aria-hidden="true"
                  className="text-tertiary shrink-0 pr-5 text-right select-none"
                  style={{ width: gutterWidth }}
                >
                  {index + 1}
                </span>
              )}
              <code
                className={cn(
                  "pr-6",
                  wrap ? "[overflow-wrap:anywhere] whitespace-pre-wrap" : "whitespace-pre",
                )}
              >
                {tokens?.[index]
                  ? tokens[index].map((token, i) => (
                      <span
                        // biome-ignore lint/suspicious/noArrayIndexKey: tokens are positional
                        key={i}
                        style={{ color: token.color, fontWeight: token.bold ? 600 : undefined }}
                      >
                        {token.content}
                      </span>
                    ))
                  : line || " "}
              </code>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
