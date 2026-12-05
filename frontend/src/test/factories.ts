import type { Tokens, User } from "@/shared/api/wire";

function base64url(value: string): string {
  return btoa(value).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** A structurally valid (unsigned) JWT carrying the claims the client reads. */
export function fakeJwt(username: string, tokenType = "access"): string {
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64url(JSON.stringify({ user_id: 1, username, token_type: tokenType }));
  return `${header}.${payload}.signature`;
}

export const mira: User = { id: 1, email: "mira@example.com", username: "mira" };

let counter = 0;

export function tokensFor(username: string, expiresIn = 86_400): Tokens {
  counter++;
  return {
    access_token: `${fakeJwt(username)}${counter}`,
    refresh_token: `refresh-${username}-${counter}`,
    expires_in: expiresIn,
  };
}

export function snippetWire(overrides: Record<string, unknown> = {}) {
  return {
    id: "V1StGXR8_Z5jdHi6B-myT",
    username: "mira",
    title: "useDebounced",
    content: 'import { useEffect } from "react";',
    language: "typescript",
    size: 34,
    views: 3,
    likes: 1,
    liked: false,
    created_at: "2026-12-08T09:14:00Z",
    ...overrides,
  };
}
