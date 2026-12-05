import { useEffect, useSyncExternalStore } from "react";

/** Breadcrumb segments shown in the header after "pastely /" (PRD §6.3). Set by the current page. */
export interface Crumb {
  label: string;
  href?: string;
}

let crumbs: Crumb[] = [];
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useBreadcrumbTrail(): Crumb[] {
  return useSyncExternalStore(
    subscribe,
    () => crumbs,
    () => crumbs,
  );
}

export function useBreadcrumbs(next: Crumb[]): void {
  const key = JSON.stringify(next);
  useEffect(() => {
    crumbs = JSON.parse(key) as Crumb[];
    for (const listener of listeners) listener();
  }, [key]);
}
