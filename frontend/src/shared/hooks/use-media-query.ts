import { useSyncExternalStore } from "react";

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia?.(query);
      list?.addEventListener?.("change", onChange);
      return () => list?.removeEventListener?.("change", onChange);
    },
    () => window.matchMedia?.(query).matches ?? false,
    () => false,
  );
}

export const MOBILE_QUERY = "(max-width: 639px)";

/**
 * Below 640 px the app renders its mobile variants (PRD M6). Components switch by rendering, not by
 * CSS, so only one variant of each control exists in the DOM and the accessibility tree.
 */
export function useIsMobile(): boolean {
  return useMediaQuery(MOBILE_QUERY);
}

/** The rail with sort controls shows from 1024 px; below, the controls sit above the list. */
export function useIsDesktop(): boolean {
  return useMediaQuery("(min-width: 1024px)");
}

export function isMobileNow(): boolean {
  return typeof window !== "undefined" && (window.matchMedia?.(MOBILE_QUERY).matches ?? false);
}
