import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";

const THEME_KEY = "pastely_theme";

function getInitialTheme(): Theme {
  const stored = localStorage.getItem(THEME_KEY) as Theme | null;
  if (stored) return stored;

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

// Module-level store so every useTheme() consumer shares one state.
// index.html applies the initial class before first paint; this re-apply
// keeps the DOM correct even if that script is ever removed.
let theme: Theme = getInitialTheme();
const listeners = new Set<() => void>();

function applyTheme(next: Theme) {
  document.documentElement.classList.toggle("dark", next === "dark");
}

applyTheme(theme);

function setTheme(next: Theme) {
  theme = next;
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTheme() {
  const current = useSyncExternalStore(subscribe, () => theme);

  return {
    theme: current,
    toggleTheme: () => setTheme(theme === "dark" ? "light" : "dark"),
  };
}
