import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sessionStore } from "@/shared/session/store";
import { mira, tokensFor } from "@/test/factories";
import { json, mockFetch, networkError, text } from "@/test/fetch-mock";
import { apiRequest } from "./client";
import { ApiError, SessionExpiredError } from "./errors";

beforeEach(() => {
  sessionStore.signOut();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("apiRequest", () => {
  it("sends anonymous public reads without a token", async () => {
    const { calls } = mockFetch(() => json(200, { ok: true }));
    await expect(apiRequest("/v1/snippets")).resolves.toEqual({ ok: true });
    expect(calls[0]?.authorization).toBeNull();
  });

  it("attaches the bearer token when signed in", async () => {
    const session = sessionStore.signIn(mira, tokensFor("mira"));
    const { calls } = mockFetch(() => json(200, {}));
    await apiRequest("/v1/snippets");
    expect(calls[0]?.authorization).toBe(`Bearer ${session.accessToken}`);
  });

  it("refreshes first when the access token is about to expire", async () => {
    sessionStore.signIn(mira, tokensFor("mira", 30));
    const fresh = tokensFor("mira");
    const { calls } = mockFetch(
      () => json(200, fresh),
      () => json(200, {}),
    );
    await apiRequest("/v1/snippets");
    expect(calls.map((c) => c.url)).toEqual(["/v1/auth/refresh", "/v1/snippets"]);
    expect(calls[1]?.authorization).toBe(`Bearer ${fresh.access_token}`);
    expect(sessionStore.get()?.refreshToken).toBe(fresh.refresh_token);
  });

  it("refreshes and replays once after a 401", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    const fresh = tokensFor("mira");
    const { calls } = mockFetch(
      () => json(401, { error: "authentication required" }),
      () => json(200, fresh),
      () => json(201, { id: "x" }),
    );
    await expect(apiRequest("/v1/snippets", { method: "POST", body: {}, auth: "required" })).resolves.toEqual(
      {
        id: "x",
      },
    );
    expect(calls).toHaveLength(3);
    expect(calls[2]?.authorization).toBe(`Bearer ${fresh.access_token}`);
  });

  it("shares one refresh between concurrent requests", async () => {
    sessionStore.signIn(mira, tokensFor("mira", 10));
    const fresh = tokensFor("mira");
    const { calls } = mockFetch(
      () => json(200, fresh),
      () => json(200, { a: 1 }),
      () => json(200, { b: 2 }),
    );
    await Promise.all([apiRequest("/v1/snippets?a"), apiRequest("/v1/snippets?b")]);
    expect(calls.filter((c) => c.url === "/v1/auth/refresh")).toHaveLength(1);
  });

  it("falls back to an anonymous read when the refresh is rejected", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    const expired = vi.fn();
    const stop = sessionStore.onExpired(expired);
    const { calls } = mockFetch(
      () => json(401, { error: "authentication required" }),
      () => json(401, { error: "authentication required" }),
      () => json(200, { items: [] }),
    );
    await expect(apiRequest("/v1/snippets")).resolves.toEqual({ items: [] });
    expect(calls[2]?.authorization).toBeNull();
    expect(sessionStore.get()).toBeNull();
    expect(expired).toHaveBeenCalledOnce();
    stop();
  });

  it("treats a 422 from refresh like a 401", async () => {
    sessionStore.signIn(mira, tokensFor("mira", 10));
    mockFetch(() => json(422, { error: "invalid request body" }));
    await expect(
      apiRequest("/v1/snippets/x/like", { method: "POST", auth: "required" }),
    ).rejects.toBeInstanceOf(SessionExpiredError);
    expect(sessionStore.get()).toBeNull();
  });

  it("keeps the session when the refresh fails on the network", async () => {
    const session = sessionStore.signIn(mira, tokensFor("mira", 10));
    mockFetch(networkError);
    await expect(apiRequest("/v1/snippets")).rejects.toMatchObject({ kind: "network" });
    expect(sessionStore.get()?.sessionId).toBe(session.sessionId);
  });

  it("signs out when the refreshed token belongs to another user", async () => {
    sessionStore.signIn(mira, tokensFor("mira", 10));
    mockFetch(
      () => json(200, tokensFor("someone-else")),
      () => json(200, {}),
    );
    await apiRequest("/v1/snippets");
    expect(sessionStore.get()).toBeNull();
  });

  it("does not revive a session that another tab signed out during a refresh", async () => {
    sessionStore.signIn(mira, tokensFor("mira", 10));
    mockFetch(
      () => {
        // Another tab signs out while the refresh is in flight.
        window.localStorage.clear();
        return json(200, tokensFor("mira"));
      },
      () => json(200, {}),
    );
    await apiRequest("/v1/snippets");
    expect(sessionStore.get()).toBeNull();
    expect(window.localStorage.length).toBe(0);
  });

  it("parses JSON and plain-text errors", async () => {
    mockFetch(
      () => json(404, { error: "snippet not found" }),
      () => text(503, "request timeout"),
      () => text(500, "Internal Server Error"),
    );
    await expect(apiRequest("/v1/snippets/a")).rejects.toMatchObject({
      kind: "notFound",
      message: "snippet not found",
    });
    await expect(apiRequest("/v1/snippets/b")).rejects.toMatchObject({
      kind: "timeout",
      message: "request timeout",
    });
    await expect(apiRequest("/v1/snippets/c")).rejects.toMatchObject({ kind: "server" });
  });

  it("maps a dropped connection to a network error", async () => {
    mockFetch(networkError);
    const error = await apiRequest("/v1/snippets").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).kind).toBe("network");
  });

  it("returns undefined for 204", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    mockFetch(() => new Response(null, { status: 204 }));
    await expect(
      apiRequest("/v1/snippets/x", { method: "DELETE", auth: "required" }),
    ).resolves.toBeUndefined();
  });
});
