const AUTH_PATHS = new Set(["/login", "/register"]);

/**
 * Validates a `next` redirect target (PRD §7.3 "Redirect targets").
 * Accepts only same-origin paths that are not the auth pages; anything else becomes "/".
 */
export function safeNext(next: unknown, origin: string = window.location.origin): string {
  if (typeof next !== "string" || next === "") return "/";
  let url: URL;
  try {
    url = new URL(next, origin);
  } catch {
    return "/";
  }
  if (url.origin !== origin) return "/";
  if (AUTH_PATHS.has(url.pathname)) return "/";
  return `${url.pathname}${url.search}${url.hash}`;
}
