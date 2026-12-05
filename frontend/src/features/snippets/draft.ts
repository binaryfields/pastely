import { z } from "zod/mini";

/** The create-form draft (PRD C-8). The only module that uses sessionStorage. */
const draftSchema = z.object({
  title: z.string(),
  language: z.string(),
  expiresInDays: z.number(),
  content: z.string(),
});

export type Draft = z.infer<typeof draftSchema>;

const KEY = "pastely.draft";

export function loadDraft(): Draft | null {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = draftSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function saveDraft(draft: Draft): void {
  try {
    const empty = draft.title.trim() === "" && draft.content.trim() === "";
    if (empty) window.sessionStorage.removeItem(KEY);
    else window.sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // Storage unavailable: the form still works, the draft just isn't kept.
  }
}

export function clearDraft(): void {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // Ignore.
  }
}
