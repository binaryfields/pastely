import { ApiError } from "./errors";

/**
 * Auth wire types (PRD §4.2). They live here because the refresh pipeline needs them.
 * They are validated with small hand-written guards instead of Zod, so the app shell's first load
 * carries no schema library (PRD §8 budget). Snippet responses, which load lazily, use Zod.
 */
export interface User {
  id: number;
  email: string;
  username: string;
}

export interface Tokens {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

/** Note the singular "token" key. */
export interface AuthResponse {
  user: User;
  token: Tokens;
}

type Shape = Record<string, unknown>;

function isObject(value: unknown): value is Shape {
  return typeof value === "object" && value !== null;
}

export function isUser(value: unknown): value is User {
  return (
    isObject(value) &&
    typeof value.id === "number" &&
    typeof value.email === "string" &&
    typeof value.username === "string"
  );
}

export function isTokens(value: unknown): value is Tokens {
  return (
    isObject(value) &&
    typeof value.access_token === "string" &&
    typeof value.refresh_token === "string" &&
    typeof value.expires_in === "number"
  );
}

function contractError(what: string): ApiError {
  return new ApiError(0, "server", `Unexpected ${what} from the server.`);
}

export function parseTokens(data: unknown): Tokens {
  if (!isTokens(data)) throw contractError("token response");
  return data;
}

export function parseAuthResponse(data: unknown): AuthResponse {
  if (!isObject(data) || !isUser(data.user) || !isTokens(data.token)) throw contractError("sign-in response");
  return { user: data.user, token: data.token };
}
