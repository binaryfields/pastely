import { useCallback } from "react";
import { toast } from "@/shared/ui/sonner";

/** Copies text and confirms with a toast, which screen readers announce (PRD R-3, R-4). */
export function useCopy() {
  return useCallback(async (text: string, label = "Copied") => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(label);
    } catch {
      toast.error("Couldn't copy. Select the text and copy it manually.");
    }
  }, []);
}
