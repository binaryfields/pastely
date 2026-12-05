import { useEffect } from "react";

/** Sets the document title as "<title> · Pastely" (PRD G-4). */
export function useDocumentTitle(title: string | null | undefined): void {
  useEffect(() => {
    document.title = title ? `${title} · Pastely` : "Pastely";
  }, [title]);
}
