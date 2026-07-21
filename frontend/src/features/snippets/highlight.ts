import { useQuery } from "@tanstack/react-query";

/**
 * Warm, low-saturation syntax themes chosen to sit on the paper/ink surfaces
 * rather than the cooler GitHub defaults. Shiki emits dual-theme CSS variables;
 * index.css swaps to `--shiki-dark` under the `.dark` class.
 */
const THEMES = { light: "vitesse-light", dark: "vitesse-dark" } as const;

function escapeHtml(code: string): string {
  return code
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Fallback keeps the same per-line markup shiki produces, so the line-number
// gutter and wrapping behave identically for unsupported languages.
function plainFallback(code: string): string {
  const lines = code
    .split("\n")
    .map((line) => `<span class="line">${escapeHtml(line) || " "}</span>`)
    .join("\n");
  return `<pre class="shiki"><code>${lines}</code></pre>`;
}

async function highlight(code: string, language: string): Promise<string> {
  // Dynamic import keeps shiki (the largest dependency) out of the entry
  // chunk; its shorthand caches the highlighter internally.
  const { codeToHtml } = await import("shiki");
  try {
    return await codeToHtml(code, { lang: language, themes: THEMES });
  } catch {
    return plainFallback(code);
  }
}

export function useHighlightedCode(code: string, language?: string) {
  const lang = language || "plaintext";
  return useQuery({
    queryKey: ["highlight", lang, code],
    queryFn: () => highlight(code, lang),
    staleTime: Infinity,
  });
}
