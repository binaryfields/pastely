import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DATA_ELEMENT_ID, resetInitialSnippet } from "@/features/snippets/initial-data";
import { sessionStore } from "@/shared/session/store";
import { mira, snippetWire, tokensFor } from "@/test/factories";
import { json, pageOf, routeFetch } from "@/test/fetch-mock";
import { onPhone } from "@/test/media";
import { renderApp } from "@/test/render";

const today = new Date().toISOString();

/** A snippet by devon at s1, as an anonymous or other reader sees it. */
function routes() {
  return routeFetch(
    ["GET", /^\/v1\/snippets$/, (_c, url) => pageOf([], url)],
    [
      "GET",
      /^\/v1\/snippets\/s1$/,
      () => json(200, snippetWire({ id: "s1", title: "Shared", username: "devon" })),
    ],
    ["GET", /^\/v1\/users\/[^/]+\/snippets$/, (_c, url) => pageOf([], url)],
  );
}

/** A snippet by mira at s1 that she can delete. */
const ownerRoutes = () =>
  routeFetch(
    [
      "GET",
      /^\/v1\/snippets$/,
      (_c, url) => pageOf([snippetWire({ id: "s1", title: "One", created_at: today })], url),
    ],
    [
      "GET",
      /^\/v1\/snippets\/s1$/,
      () => json(200, snippetWire({ id: "s1", title: "Mine", username: "mira", content: "a\nb\nc" })),
    ],
    ["GET", /^\/v1\/users\/[^/]+\/snippets$/, (_c, url) => pageOf([], url)],
    ["DELETE", /^\/v1\/snippets\/s1$/, () => new Response(null, { status: 204 })],
  );

function embed(snippet: Record<string, unknown>) {
  const script = document.createElement("script");
  script.type = "application/json";
  script.id = DATA_ELEMENT_ID;
  script.textContent = JSON.stringify(snippet);
  document.body.append(script);
}

afterEach(() => {
  resetInitialSnippet();
  document.getElementById(DATA_ELEMENT_ID)?.remove();
});

describe("owner-only actions (R-7)", () => {
  it("shows Delete on the snippet page only to its author", async () => {
    routeFetch(
      [
        "GET",
        /^\/v1\/snippets\/s1$/,
        () => json(200, snippetWire({ id: "s1", title: "Mine", username: "mira" })),
      ],
      ["GET", /^\/v1\/users\/mira\/snippets$/, (_c, url) => pageOf([], url)],
    );
    sessionStore.signIn(mira, tokensFor("mira"));
    renderApp("/s/s1");
    expect(await screen.findByRole("heading", { level: 1, name: "Mine" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });

  it("hides Delete on someone else's snippet", async () => {
    routeFetch(
      [
        "GET",
        /^\/v1\/snippets\/s2$/,
        () => json(200, snippetWire({ id: "s2", title: "Theirs", username: "devon" })),
      ],
      ["GET", /^\/v1\/users\/devon\/snippets$/, (_c, url) => pageOf([], url)],
    );
    sessionStore.signIn(mira, tokensFor("mira"));
    renderApp("/s/s2");
    expect(await screen.findByRole("heading", { level: 1, name: "Theirs" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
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

describe("mobile snippet page (R-14)", () => {
  beforeEach(onPhone);

  it("puts actions in a toolbar and an action row, compacts the stats, and wraps by default", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    ownerRoutes();
    const { user, router } = renderApp("/s/s1");
    expect(await screen.findByRole("heading", { level: 1, name: "Mine" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Explore" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy code" })).toBeInTheDocument();
    expect(screen.getByText("Lines")).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Wrap" })).toBeChecked();

    await user.click(screen.getByRole("button", { name: "More actions" }));
    await user.click(await screen.findByRole("menuitem", { name: "Delete" }));
    const dialog = await screen.findByRole("alertdialog");
    await user.click(within(dialog).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/u/mira"));
  });
});

describe("shared-link payload (R-15)", () => {
  it("renders an embedded snippet without fetching it", async () => {
    embed(snippetWire({ id: "s1", title: "Shared", username: "devon", likes: 2 }));
    const { calls } = routeFetch(["GET", /^\/v1\/users\/devon\/snippets$/, (_c, url) => pageOf([], url)]);
    renderApp("/s/s1");
    expect(await screen.findByRole("heading", { level: 1, name: "Shared" })).toBeInTheDocument();
    expect(calls.some((c) => /\/v1\/snippets\/s1($|\/)/.test(c.url))).toBe(false);
  });

  it("loads a signed-in reader's like state and keeps Like disabled until then", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    embed(snippetWire({ id: "s1", title: "Shared", username: "devon", likes: 2, liked: false }));
    let release: (r: Response) => void = () => {};
    const { calls } = routeFetch(
      ["GET", /^\/v1\/snippets\/s1\/like$/, () => new Promise<Response>((resolve) => (release = resolve))],
      ["GET", /^\/v1\/users\/devon\/snippets$/, (_c, url) => pageOf([], url)],
    );
    renderApp("/s/s1");
    const like = await screen.findByRole("button", { name: "Like 2 likes" });
    expect(like).toBeDisabled();

    release(json(200, { liked: true, likes: 3 }));
    const liked = await screen.findByRole("button", { name: "Liked 3 likes" });
    await waitFor(() => expect(liked).toBeEnabled());
    expect(liked).toHaveAttribute("aria-pressed", "true");
    expect(calls.some((c) => /\/v1\/snippets\/s1$/.test(c.url))).toBe(false);
  });

  it("fetches normally when the block is for another snippet", async () => {
    embed(snippetWire({ id: "other", title: "Not this one" }));
    const { calls } = routeFetch(
      [
        "GET",
        /^\/v1\/snippets\/s1$/,
        () => json(200, snippetWire({ id: "s1", title: "Fetched", username: "devon" })),
      ],
      ["GET", /^\/v1\/users\/devon\/snippets$/, (_c, url) => pageOf([], url)],
    );
    renderApp("/s/s1");
    expect(await screen.findByRole("heading", { level: 1, name: "Fetched" })).toBeInTheDocument();
    expect(calls.filter((c) => /\/v1\/snippets\/s1$/.test(c.url))).toHaveLength(1);
  });
});

describe("expired snippet (G-9)", () => {
  it("shows the expired-snippet page and the 404 page", async () => {
    routeFetch(["GET", /^\/v1\/snippets\/gone$/, () => json(404, { error: "snippet not found" })]);
    renderApp("/s/gone");
    expect(
      await screen.findByRole("heading", { name: "This snippet doesn't exist or has expired" }),
    ).toBeInTheDocument();
  });
});
