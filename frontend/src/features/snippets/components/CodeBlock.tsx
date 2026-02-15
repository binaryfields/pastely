import { useEffect, useState } from "react";

interface CodeBlockProps {
  code: string;
  language?: string;
}

export function CodeBlock({ code, language = "plaintext" }: CodeBlockProps) {
  const [html, setHtml] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function highlight() {
      setIsLoading(true);
      try {
        // Dynamic import keeps shiki (the largest dependency) out of the
        // entry chunk; its shorthand caches the highlighter internally.
        const { codeToHtml } = await import("shiki");
        const highlighted = await codeToHtml(code, {
          lang: language || "plaintext",
          themes: {
            light: "github-light",
            dark: "github-dark",
          },
        });
        if (!cancelled) {
          setHtml(highlighted);
        }
      } catch {
        // Fall back to plain text if language is not supported
        if (!cancelled) {
          const escaped = code
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
          setHtml(`<pre class="shiki"><code>${escaped}</code></pre>`);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    highlight();

    return () => {
      cancelled = true;
    };
  }, [code, language]);

  if (isLoading) {
    return (
      <div className="rounded-lg border bg-muted/50 p-4">
        <pre className="overflow-x-auto text-sm">
          <code>{code}</code>
        </pre>
      </div>
    );
  }

  return (
    <div
      className="overflow-hidden rounded-lg border [&_pre]:overflow-x-auto [&_pre]:p-4 [&_pre]:text-sm [&_.shiki]:bg-muted/50 dark:[&_.shiki]:!bg-muted/50"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
