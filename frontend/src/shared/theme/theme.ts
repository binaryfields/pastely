import { useSyncExternalStore } from "react";

/**
 * Theme preference (PRD G-5): follows the OS until the user picks a theme, then persists the choice.
 * The only module that stores the theme; public/theme-init.js applies it before first paint.
 */
export type ThemePreference = "system" | "light" | "dark";
export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "pastely.theme";

const listeners = new Set<() => void>();

function systemMode(): ThemeMode {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches === false ? "light" : "dark";
}

export function readPreference(): ThemePreference {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

export function resolveMode(preference: ThemePreference = readPreference()): ThemeMode {
  return preference === "system" ? systemMode() : preference;
}

function apply(mode: ThemeMode): void {
  const root = document.documentElement;
  root.classList.toggle("dark", mode === "dark");
  root.style.colorScheme = mode;
}

let mode: ThemeMode = typeof window === "undefined" ? "dark" : resolveMode();

function update(): void {
  const next = resolveMode();
  apply(next);
  if (next !== mode) {
    mode = next;
    for (const listener of listeners) listener();
  }
}

export function setThemePreference(preference: ThemePreference): void {
  try {
    if (preference === "system") window.localStorage.removeItem(THEME_STORAGE_KEY);
    else window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Storage unavailable: the choice lasts for this page only.
  }
  update();
}

export function useThemeMode(): ThemeMode {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => mode,
    () => "dark",
  );
}

if (typeof window !== "undefined") {
  apply(mode);
  window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener?.("change", update);
  window.addEventListener("storage", (event) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) update();
  });
}
