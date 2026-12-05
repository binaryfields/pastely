import { useEffect } from "react";
import { type Draft, saveDraft } from "./draft";

/**
 * Keeps the draft in sessionStorage so it survives sign-in redirects and reloads (PRD C-8).
 * Saves at most once per pause in typing.
 */
export function useDraftAutosave({ title, language, expiresInDays, content }: Draft, delayMs = 300): void {
  useEffect(() => {
    const id = window.setTimeout(() => saveDraft({ title, language, expiresInDays, content }), delayMs);
    return () => window.clearTimeout(id);
  }, [title, language, expiresInDays, content, delayMs]);
}
