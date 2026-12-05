import { usernameFromToken } from "@/shared/session/jwt";
import { type Session, sessionStore } from "@/shared/session/store";
import { ApiError, kindForStatus, SessionExpiredError } from "./errors";
import { parseTokens } from "./wire";

/**
 * The only module that calls fetch (PRD §7.3).
 *
 * Pipeline for every call outside /v1/auth/:
 * 1. Refresh first if the access token expires within 60 seconds.
 * 2. Attach the bearer token when a session exists.
 * 3. On 401 with a token attached, refresh and replay once (safe: the auth middleware rejects
 *    before any handler runs).
 * 4. If the refresh fails with 401 or 422, expire the session. Public reads continue anonymously;
 *    other requests fail with SessionExpiredError.
 * 5. If the refresh fails for another reason (network, 5xx), keep the session and fail the request.
 */

export type AuthMode = "none" | "optional" | "required";

export interface RequestOptions {
  method?: "GET" | "POST" | "DELETE";
  body?: unknown;
  auth?: AuthMode;
  signal?: AbortSignal;
}

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
const REFRESH_MARGIN_MS = 60_000;

let inflightRefresh: Promise<Session | null> | null = null;

export async function apiRequest(path: string, options: RequestOptions = {}): Promise<unknown> {
  const { method = "GET", body, auth = "optional", signal } = options;

  if (auth === "none") {
    return parse(await send(path, method, body, undefined, signal));
  }

  const isPublicRead = method === "GET" && auth === "optional";
  let session = sessionStore.get();

  if (session && session.accessExpiresAt - Date.now() < REFRESH_MARGIN_MS) {
    session = await refresh(session);
    if (!session && !isPublicRead) throw new SessionExpiredError();
  }

  if (!session && auth === "required") {
    throw new ApiError(401, "unauthorized", "Sign in to continue.");
  }

  let response = await send(path, method, body, session?.accessToken, signal);

  if (response.status === 401 && session) {
    const next = await refresh(session);
    if (next) {
      response = await send(path, method, body, next.accessToken, signal);
    } else if (isPublicRead) {
      response = await send(path, method, body, undefined, signal);
    } else {
      throw new SessionExpiredError();
    }
  }

  return parse(response);
}

/** Single-flight refresh. Resolves to the session to use, or null when the session has ended. */
function refresh(session: Session): Promise<Session | null> {
  if (!inflightRefresh) {
    inflightRefresh = doRefresh(session).finally(() => {
      inflightRefresh = null;
    });
  }
  return inflightRefresh;
}

async function doRefresh(session: Session): Promise<Session | null> {
  const response = await send("/v1/auth/refresh", "POST", { refresh_token: session.refreshToken });

  if (response.status === 401 || response.status === 422) {
    // Another tab may already have refreshed this session with the same refresh token.
    const stored = sessionStore.reload();
    if (stored && stored.sessionId === session.sessionId && stored.refreshToken !== session.refreshToken) {
      return stored;
    }
    // A different session (sign-out or user switch elsewhere) must not run this request.
    if (stored && stored.sessionId !== session.sessionId) return null;
    sessionStore.expire();
    return null;
  }

  if (!response.ok) throw await toApiError(response);

  const tokens = parseTokens(await response.json());
  if (usernameFromToken(tokens.access_token) !== session.user.username) {
    sessionStore.expire();
    return null;
  }

  if (sessionStore.replaceTokens(session, tokens)) return sessionStore.get();
  // The stored session changed while refreshing. Use it only if it is still the same session.
  const stored = sessionStore.get();
  return stored && stored.sessionId === session.sessionId ? stored : null;
}

async function send(
  path: string,
  method: string,
  body: unknown,
  accessToken?: string,
  signal?: AbortSignal,
): Promise<Response> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  try {
    return await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(0, "network", "Network error");
  }
}

async function parse(response: Response): Promise<unknown> {
  if (!response.ok) throw await toApiError(response);
  if (response.status === 204) return undefined;
  const text = await response.text();
  return text === "" ? undefined : JSON.parse(text);
}

async function toApiError(response: Response): Promise<ApiError> {
  let message = response.statusText || `Request failed with status ${response.status}`;
  try {
    const text = (await response.text()).trim();
    if (text) {
      try {
        const json: unknown = JSON.parse(text);
        if (json && typeof json === "object" && "error" in json && typeof json.error === "string") {
          message = json.error;
        } else {
          message = text;
        }
      } catch {
        message = text;
      }
    }
  } catch {
    // Keep the status text.
  }
  return new ApiError(response.status, kindForStatus(response.status), message);
}
