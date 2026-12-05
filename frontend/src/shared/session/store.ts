import { useSyncExternalStore } from "react";
import { isUser, type Tokens, type User } from "@/shared/api/wire";

/**
 * The session store (PRD §7.3). It is the only module that touches the session in localStorage.
 * `sessionId` is created at sign-in; together with the refresh token it guards writes from
 * in-flight refreshes, so another tab's sign-out or user switch is never undone.
 */
export interface Session {
  sessionId: string;
  user: User;
  accessToken: string;
  refreshToken: string;
  accessExpiresAt: number;
}

function isSession(value: unknown): value is Session {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.sessionId === "string" &&
    isUser(v.user) &&
    typeof v.accessToken === "string" &&
    typeof v.refreshToken === "string" &&
    typeof v.accessExpiresAt === "number"
  );
}

export const SESSION_STORAGE_KEY = "pastely.session";

type Listener = () => void;

function readStorage(): Session | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isSession(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeStorage(session: Session | null): void {
  try {
    if (session) window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    else window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Storage can be unavailable (private mode, quota). The in-memory session still works for this tab.
  }
}

function newSessionId(): string {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function toSession(sessionId: string, user: User, tokens: Tokens, now: number): Session {
  return {
    sessionId,
    user,
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    accessExpiresAt: now + tokens.expires_in * 1000,
  };
}

function sameSession(a: Session | null, b: Session | null): boolean {
  return a?.sessionId === b?.sessionId && a?.accessToken === b?.accessToken;
}

let current: Session | null = typeof window === "undefined" ? null : readStorage();
const listeners = new Set<Listener>();
const expiredListeners = new Set<Listener>();

function emit(): void {
  for (const listener of listeners) listener();
}

export const sessionStore = {
  get(): Session | null {
    return current;
  },

  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  /** Fires when a session ends because a refresh failed, not on a deliberate sign-out. */
  onExpired(listener: Listener): () => void {
    expiredListeners.add(listener);
    return () => {
      expiredListeners.delete(listener);
    };
  },

  signIn(user: User, tokens: Tokens, now: number = Date.now()): Session {
    current = toSession(newSessionId(), user, tokens, now);
    writeStorage(current);
    emit();
    return current;
  },

  signOut(): void {
    current = null;
    writeStorage(null);
    emit();
  },

  expire(): void {
    current = null;
    writeStorage(null);
    emit();
    for (const listener of expiredListeners) listener();
  },

  /** Re-reads storage, for example after another tab may have changed it. */
  reload(): Session | null {
    const stored = readStorage();
    if (!sameSession(stored, current)) {
      current = stored;
      emit();
    }
    return current;
  },

  /**
   * Guarded write: stores refreshed tokens only if the stored session still has the session id and
   * refresh token the refresh started from. Otherwise it adopts the stored state and returns false.
   */
  replaceTokens(
    expected: Pick<Session, "sessionId" | "refreshToken">,
    tokens: Tokens,
    now: number = Date.now(),
  ): boolean {
    const stored = readStorage();
    if (!stored || stored.sessionId !== expected.sessionId || stored.refreshToken !== expected.refreshToken) {
      if (!sameSession(stored, current)) {
        current = stored;
        emit();
      }
      return false;
    }
    current = toSession(stored.sessionId, stored.user, tokens, now);
    writeStorage(current);
    emit();
    return true;
  },
};

/** Follows sign-in and sign-out in other tabs. The app entry starts it once; returns a stop function. */
export function syncSessionAcrossTabs(): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === SESSION_STORAGE_KEY || event.key === null) sessionStore.reload();
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

export function useSession(): Session | null {
  return useSyncExternalStore(sessionStore.subscribe, sessionStore.get, () => null);
}
