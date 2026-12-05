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
}

/**
 * Renders code as escaped plain text immediately, then swaps in highlighted tokens once the grammar
 * loads. Tokens render as React text nodes, never as HTML. Line numbers sit in a separate column
 * that selection skips.
 */
export function CodeView({ code: rawCode, grammar, wrap = false, className }: CodeViewProps) {
  const code = withoutTrailingNewline(rawCode);
  const lines = useMemo(() => code.split("\n"), [code]);
  const tooLarge = code.length > MAX_HIGHLIGHT_CHARS || lines.length > MAX_HIGHLIGHT_LINES;
  const [tokens, setTokens] = useState<HighlightToken[][] | null>(null);
  const mode = useThemeMode();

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
            // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional and never reorder
            <div key={index} className="flex min-h-6">
              <span
                aria-hidden="true"
                className="text-tertiary shrink-0 pr-5 text-right select-none"
                style={{ width: gutterWidth }}
              >
                {index + 1}
              </span>
              <code className={cn("pr-6", wrap ? "break-all whitespace-pre-wrap" : "whitespace-pre")}>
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
