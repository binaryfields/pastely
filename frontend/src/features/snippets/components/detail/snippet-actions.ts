import type { Language } from "@/shared/lib/languages";
import { slugify } from "@/shared/lib/text";
import type { SnippetDetail } from "../../model";

/** The page URL without a line anchor. */
export function canonicalUrl(): string {
  return window.location.href.split("#")[0] ?? window.location.href;
}

/** The Web Share API exists on most mobile browsers (PRD R-11); elsewhere Copy link stays. */
export function canShare(): boolean {
  return typeof navigator.share === "function";
}

export async function share(title: string, url: string) {
  try {
    await navigator.share({ title, url });
  } catch {
    // Dismissing the share sheet rejects; nothing to report.
  }
}

export function fileName(snippet: SnippetDetail, language: Language): string {
  return `${slugify(snippet.title)}.${language.ext}`;
}

export function download(snippet: SnippetDetail, language: Language) {
  const blob = new Blob([snippet.content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName(snippet, language);
  anchor.click();
  URL.revokeObjectURL(url);
}
