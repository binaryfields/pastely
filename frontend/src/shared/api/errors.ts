export type ApiErrorKind =
  | "unauthorized"
  | "forbidden"
  | "notFound"
  | "conflict"
  | "invalid"
  | "timeout"
  | "server"
  | "network";

/** Every non-2xx response and every transport failure becomes an ApiError (PRD §7.3). */
export class ApiError extends Error {
  readonly status: number;
  readonly kind: ApiErrorKind;

  constructor(status: number, kind: ApiErrorKind, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.kind = kind;
  }
}

/** The session ended and could not be refreshed while a mutation needed it. */
export class SessionExpiredError extends ApiError {
  constructor() {
    super(401, "unauthorized", "Your session has expired. Please sign in again.");
    this.name = "SessionExpiredError";
  }
}

export function kindForStatus(status: number): ApiErrorKind {
  switch (status) {
    case 401:
      return "unauthorized";
    case 403:
      return "forbidden";
    case 404:
      return "notFound";
    case 409:
      return "conflict";
    case 422:
      return "invalid";
    case 503:
      return "timeout";
    default:
      return "server";
  }
}

export function isApiError(error: unknown, kind?: ApiErrorKind): error is ApiError {
  return error instanceof ApiError && (kind === undefined || error.kind === kind);
}

/** A short, user-facing description of an error. */
export function describeError(error: unknown): string {
  if (!(error instanceof ApiError)) return "Something went wrong.";
  switch (error.kind) {
    case "network":
      return "Can't reach Pastely. Check your connection and try again.";
    case "timeout":
      return "The server took too long to respond. Try again.";
    case "server":
      return "Something went wrong on our side. Try again.";
    default:
      return error.message;
  }
}
