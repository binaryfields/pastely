import { API_BASE_URL } from "@/shared/lib/constants";
import {
  getAccessToken,
  getRefreshToken,
  setTokens,
  clearSession,
} from "@/shared/lib/storage";
interface ApiError {
  error: string;
}

interface TokenPair {
  access_token: string;
  refresh_token: string;
}

interface RequestOptions {
  auth?: boolean;
}

class ApiClient {
  private baseUrl: string;
  private isRefreshing = false;
  private refreshPromise: Promise<boolean> | null = null;
  private onSessionExpired: (() => void) | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  setOnSessionExpired(callback: (() => void) | null): void {
    this.onSessionExpired = callback;
  }

  private async refreshToken(): Promise<boolean> {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return false;

    try {
      const response = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!response.ok) {
        clearSession();
        return false;
      }

      const data: TokenPair = await response.json();
      setTokens(data.access_token, data.refresh_token);
      return true;
    } catch {
      clearSession();
      return false;
    }
  }

  private async handleTokenRefresh(): Promise<boolean> {
    if (this.isRefreshing) {
      return this.refreshPromise!;
    }

    this.isRefreshing = true;
    this.refreshPromise = this.refreshToken().finally(() => {
      this.isRefreshing = false;
      this.refreshPromise = null;
    });

    return this.refreshPromise;
  }

  async request<T>(
    endpoint: string,
    options: RequestInit = {},
    { auth = false }: RequestOptions = {},
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    if (auth) {
      const token = getAccessToken();
      if (token) {
        (headers as Record<string, string>)["Authorization"] =
          `Bearer ${token}`;
      }
    }

    let response = await fetch(url, { ...options, headers });

    // Handle token refresh on 401
    if (response.status === 401 && auth) {
      const hadSession = !!getRefreshToken();
      const refreshed = await this.handleTokenRefresh();
      if (refreshed) {
        const newToken = getAccessToken();
        if (newToken) {
          (headers as Record<string, string>)["Authorization"] =
            `Bearer ${newToken}`;
        }
        response = await fetch(url, { ...options, headers });
      } else {
        if (hadSession) {
          this.onSessionExpired?.();
        }
        if ((options.method ?? "GET") === "GET") {
          // Every GET route is public; the backend only rejects a present-but-invalid
          // Authorization header, so retry the read anonymously.
          delete (headers as Record<string, string>)["Authorization"];
          response = await fetch(url, { ...options, headers });
        } else {
          throw new SessionExpiredError();
        }
      }
    }

    if (!response.ok) {
      let errorMessage = "An error occurred";
      try {
        const errorData: ApiError = await response.json();
        errorMessage = errorData.error || errorMessage;
      } catch {
        // Use default error message
      }
      throw new ApiClientError(errorMessage, response.status);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    return response.json();
  }

  get<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, { method: "GET" }, options);
  }

  post<T>(
    endpoint: string,
    data?: unknown,
    options: RequestOptions = {},
  ): Promise<T> {
    return this.request<T>(
      endpoint,
      {
        method: "POST",
        body: data ? JSON.stringify(data) : undefined,
      },
      options,
    );
  }

  delete<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, { method: "DELETE" }, options);
  }
}

export class ApiClientError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
  }
}

// Thrown only from the failed-refresh path, so error handlers can tell a
// dead session apart from an ordinary 401 (e.g. a wrong login password).
export class SessionExpiredError extends ApiClientError {
  constructor() {
    super("Session expired. Please log in again.", 401);
    this.name = "SessionExpiredError";
  }
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiClientError ? error.message : fallback;
}

export const apiClient = new ApiClient(API_BASE_URL);
