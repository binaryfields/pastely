/**
 * A one-shot snippet draft stashed in sessionStorage. The home hero writes it
 * before sending you to /create so the code survives the trip — including a
 * detour through login for signed-out visitors. CreateSnippetForm reads it once
 * on mount and clears it.
 */
const DRAFT_KEY = "pastely_draft";

export interface SnippetDraft {
  title?: string;
  content: string;
  language?: string;
}

export function saveDraft(draft: SnippetDraft): void {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // sessionStorage may be unavailable (private mode); the draft is optional.
  }
}

export function takeDraft(): SnippetDraft | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(DRAFT_KEY);
    return JSON.parse(raw) as SnippetDraft;
  } catch {
    return null;
  }
}
