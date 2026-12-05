import { type SnippetDetail, toSnippetDetail } from "./model";
import { snippetWireSchema } from "./wire";

/**
 * The snippet the server embedded in a shared link's HTML (PRD R-15, §7.9). The server's lookup
 * was this visit's one view, so seeding the cache from it avoids a second request and a second view.
 *
 * The block is read once per page load and used at most once, only for the matching snippet id.
 * A missing, malformed, or mismatched block is ignored and the page fetches normally.
 */
export const DATA_ELEMENT_ID = "pastely-data";

let read = false;
let pending: SnippetDetail | null = null;
const seeded = new Set<string>();

function readBlock(): SnippetDetail | null {
  const element = document.getElementById(DATA_ELEMENT_ID);
  if (!(element instanceof HTMLScriptElement) || element.type !== "application/json") return null;
  element.remove();
  try {
    const parsed = snippetWireSchema.safeParse(JSON.parse(element.textContent ?? ""));
    return parsed.success ? toSnippetDetail(parsed.data) : null;
  } catch {
    return null;
  }
}

/** Returns the embedded snippet for `id` the first time it is asked for, and undefined after that. */
export function takeInitialSnippet(id: string): SnippetDetail | undefined {
  if (!read) {
    read = true;
    pending = readBlock();
  }
  if (!pending || pending.id !== id) return undefined;
  const snippet = pending;
  pending = null;
  seeded.add(id);
  return snippet;
}

/**
 * Whether the cached snippet came from the embedded block. Embedded data is rendered anonymously,
 * so a signed-in reader's like state must be loaded separately.
 */
export function wasSeeded(id: string): boolean {
  return seeded.has(id);
}

/** Test helper. */
export function resetInitialSnippet(): void {
  read = false;
  pending = null;
  seeded.clear();
}
