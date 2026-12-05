import { downloadText } from "@/shared/lib/browser";
import type { Language } from "@/shared/lib/languages";
import { slugify } from "@/shared/lib/text";
import type { SnippetDetail } from "./model";

/** The file name for a snippet, from its title and language: "use-debounced.ts", or "untitled.txt". */
export function fileName(title: string, language: Language): string {
  return `${title.trim() ? slugify(title) : "untitled"}.${language.ext}`;
}

export function downloadSnippet(snippet: SnippetDetail, language: Language): void {
  downloadText(snippet.content, fileName(snippet.title, language));
}
