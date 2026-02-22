import { useQuery } from "@tanstack/react-query";

interface CodeBlockProps {
  code: string;
  language?: string;
}

async function highlight(code: string, language: string): Promise<string> {
  // Dynamic import keeps shiki (the largest dependency) out of the
  // entry chunk; its shorthand caches the highlighter internally.
  const { codeToHtml } = await import("shiki");
  try {
    return await codeToHtml(code, {
      lang: language,
      themes: {
        light: "github-light",
        dark: "github-dark",
      },
    });
  } catch {
    // Fall back to plain text if language is not supported
    const escaped = code
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    return `<pre class="shiki"><code>${escaped}</code></pre>`;
  }
}

export function CodeBlock({ code, language = "plaintext" }: CodeBlockProps) {
  const lang = language || "plaintext";
  const { data: html } = useQuery({
    queryKey: ["highlight", lang, code],
    queryFn: () => highlight(code, lang),
    staleTime: Infinity,
  });

  if (!html) {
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
