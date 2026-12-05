/**
 * Reads the `username` claim from an access token without verifying it.
 * Used only as a consistency check against the stored user (PRD §7.3).
 */
export function usernameFromToken(token: string): string | null {
  const payload = token.split(".")[1];
  if (!payload) return null;
  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
    const claims: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (claims && typeof claims === "object" && "username" in claims && typeof claims.username === "string") {
      return claims.username;
    }
    return null;
  } catch {
    return null;
  }
}
