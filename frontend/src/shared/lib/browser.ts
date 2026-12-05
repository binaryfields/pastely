/** The page URL without its fragment, such as a line anchor. */
export function canonicalUrl(): string {
  return window.location.href.split("#")[0] ?? window.location.href;
}

/** The Web Share API exists on most mobile browsers (PRD R-11); elsewhere Copy link stays. */
export function canShare(): boolean {
  return typeof navigator.share === "function";
}

export async function share(title: string, url: string): Promise<void> {
  try {
    await navigator.share({ title, url });
  } catch {
    // Dismissing the share sheet rejects; nothing to report.
  }
}

/** Saves text as a file through a temporary link. */
export function downloadText(content: string, fileName: string): void {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}
