import { cn } from "@/shared/lib/utils";
import { useHighlightedCode } from "../highlight";

interface CodeBlockProps {
  code: string;
  language?: string;
  showLineNumbers?: boolean;
  wrap?: boolean;
  /** Allow horizontal scrolling for long lines. Off for fixed previews. */
  scrollX?: boolean;
  className?: string;
}

/**
 * Renders syntax-highlighted code as an editor-style surface. Layout (line
 * numbers, wrapping, dark palette) is driven by the `.code-surface` classes in
 * index.css; chrome/toolbars are the caller's job.
 */
export function CodeBlock({
  code,
  language = "plaintext",
  showLineNumbers = true,
  wrap = false,
  scrollX = true,
  className,
}: CodeBlockProps) {
  const { data: html } = useHighlightedCode(code, language);

  const surface = cn(
    "code-surface py-3 text-left",
    scrollX ? "overflow-x-auto" : "overflow-x-hidden",
    showLineNumbers && "code-numbered",
    wrap && "code-wrap",
    className,
  );

  if (!html) {
    // Pre-highlight: same metrics as the shiki output to avoid layout shift.
    return (
      <div className={surface}>
        <pre className="shiki">
          <code>
            {code.split("\n").map((line, i) => (
              <span key={i} className="line">
                {line || " "}
              </span>
            ))}
          </code>
        </pre>
      </div>
    );
  }

  return <div className={surface} dangerouslySetInnerHTML={{ __html: html }} />;
}
