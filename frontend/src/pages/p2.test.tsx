import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { sessionStore } from "@/shared/session/store";
import { mira, snippetWire, tokensFor } from "@/test/factories";
import { json, pageOf, routeFetch } from "@/test/fetch-mock";
import { renderApp } from "@/test/render";

const items = (n: number) =>
  Array.from({ length: n }, (_, i) =>
    snippetWire({ id: `s${i}`, title: `Snippet ${i}`, created_at: new Date().toISOString() }),
  );

function routes() {
  return routeFetch(
    ["GET", /^\/v1\/snippets$/, (_c, url) => pageOf(items(3), url, 120)],
    [
      "GET",
      /^\/v1\/snippets\/s1$/,
      () => json(200, snippetWire({ id: "s1", title: "Shared", username: "devon" })),
    ],
    ["GET", /^\/v1\/users\/[^/]+\/snippets$/, (_c, url) => pageOf([], url)],
  );
}

describe("page size (D-11)", () => {
  it("puts the size in the URL and the request, and resets the page", async () => {
    const { calls } = routes();
    const { user, router } = renderApp("/?page=3");
    await screen.findAllByText("Snippet 0");
    await user.click(screen.getAllByRole("button", { name: "50 per page" })[0] as HTMLElement);
    await waitFor(() => expect(router.state.location.search).toEqual({ size: 50 }));
    await waitFor(() =>
      expect(calls.some((c) => new URL(c.url, "http://x").searchParams.get("page_size") === "50")).toBe(true),
    );
  });
});

describe("offline (G-7)", () => {
  it("shows the banner and pauses likes", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    sessionStore.signIn(mira, tokensFor("mira"));
    routes();
    renderApp("/s/s1");
    expect(await screen.findByText(/You're offline/)).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: /^Like \d+ likes$/ })).toBeDisabled();
  });
});

describe("share (R-11)", () => {
  it("offers native sharing where the browser supports it", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", { value: share, configurable: true });
    routes();
    const { user } = renderApp("/s/s1#L1");
    await user.click(await screen.findByRole("button", { name: "Share" }));
    expect(share).toHaveBeenCalledWith({ title: "Shared", url: `${window.location.origin}/s/s1` });
    Reflect.deleteProperty(navigator, "share");
  });

  it("falls back to Copy link elsewhere", async () => {
    routes();
    renderApp("/s/s1");
    expect(await screen.findByRole("button", { name: "Copy link" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Share" })).not.toBeInTheDocument();
  });
});
