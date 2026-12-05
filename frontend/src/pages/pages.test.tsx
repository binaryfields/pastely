import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { sessionStore } from "@/shared/session/store";
import { mira, snippetWire, tokensFor } from "@/test/factories";
import { json, pageOf, routeFetch } from "@/test/fetch-mock";
import { renderApp } from "@/test/render";

const today = new Date().toISOString();
const items = (n: number, username = "mira") =>
  Array.from({ length: n }, (_, i) =>
    snippetWire({ id: `s${i}`, title: `Snippet ${i}`, username, created_at: today, content: `line ${i}` }),
  );

function listRoutes(list: (url: URL) => Response = (url) => pageOf(items(3), url, 45)) {
  return routeFetch(
    [
      "GET",
      /^\/v1\/snippets$/,
      (_call, url) => (url.searchParams.get("page_size") === "100" ? pageOf(items(3), url) : list(url)),
    ],
    ["GET", /^\/v1\/users\/[^/]+\/snippets$/, (_call, url) => list(url)],
  );
}

const listCalls = (calls: { url: string }[]) =>
  calls.map((c) => new URL(c.url, "http://x")).filter((u) => u.searchParams.get("page_size") === "20");

describe("Explore", () => {
  it("keeps sort, reverse and page in the URL and the request", async () => {
    const { calls } = listRoutes();
    const { user, router } = renderApp("/");
    expect(await screen.findByRole("heading", { name: "Explore" })).toBeInTheDocument();
    await screen.findAllByText("Snippet 0");

    await user.click(screen.getAllByRole("button", { name: "Most viewed" })[0] as HTMLElement);
    await waitFor(() => expect(router.state.location.search).toEqual({ sort: "views" }));
    await waitFor(() => expect(listCalls(calls).at(-1)?.searchParams.get("sort_by")).toBe("views"));

    await user.click(screen.getAllByRole("switch", { name: /Reverse order/ })[0] as HTMLElement);
    await waitFor(() => expect(router.state.location.search).toEqual({ sort: "views", reverse: true }));
    await waitFor(() => expect(listCalls(calls).at(-1)?.searchParams.get("sort_order")).toBe("asc"));

    await user.click(await screen.findByRole("button", { name: "Next" }));
    await waitFor(() =>
      expect(router.state.location.search).toEqual({ sort: "views", reverse: true, page: 2 }),
    );
    await waitFor(() => expect(listCalls(calls).at(-1)?.searchParams.get("page")).toBe("2"));
  });

  it("opens a peek without fetching the snippet", async () => {
    const { calls } = listRoutes();
    const { user } = renderApp("/");
    await user.click(await screen.findByRole("button", { name: "Peek at Snippet 1" }));
    expect(await screen.findByRole("link", { name: "Open snippet" })).toBeInTheDocument();
    expect(calls.some((c) => /\/v1\/snippets\/s1$/.test(c.url))).toBe(false);
  });
});

describe("owner-only actions", () => {
  it("shows row delete on your own page only", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    listRoutes((url) => pageOf(items(2), url));
    renderApp("/u/mira");
    expect(await screen.findByRole("heading", { name: "Your snippets" })).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Delete Snippet 0" })).toBeInTheDocument();
  });

  it("hides row delete on someone else's page", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    listRoutes((url) => pageOf(items(2, "devon"), url));
    renderApp("/u/devon");
    await screen.findByText("Snippet 0");
    expect(screen.queryByRole("button", { name: /^Delete / })).not.toBeInTheDocument();
  });

  it("moves back a page after deleting the last row of a later page", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    const userPage = (url: URL) =>
      url.searchParams.get("page") === "2" ? pageOf(items(1), url, 21) : pageOf(items(20), url, 21);
    routeFetch(
      ["GET", /^\/v1\/users\/mira\/snippets$/, (_c, url) => userPage(url)],
      ["DELETE", /^\/v1\/snippets\/s0$/, () => new Response(null, { status: 204 })],
    );
    const { user, router } = renderApp("/u/mira?page=2");
    await user.click(await screen.findByRole("button", { name: "Delete Snippet 0" }));
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(router.state.location.search).toEqual({}));
    expect(await screen.findByText("Snippet deleted.")).toBeInTheDocument();
  });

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

describe("new snippet", () => {
  it("asks before leaving a form with unpublished text", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    listRoutes();
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    const { user, router } = renderApp("/new");
    await user.type(await screen.findByLabelText("Title"), "Unsaved");
    await user.click(screen.getByRole("link", { name: "pastely" }));
    await waitFor(() => expect(confirm).toHaveBeenCalledOnce());
    expect(router.state.location.pathname).toBe("/new");

    confirm.mockReturnValue(true);
    await user.click(screen.getByRole("link", { name: "pastely" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/"));
  });

  it("leaves an empty form without asking", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    listRoutes();
    const confirm = vi.spyOn(window, "confirm");
    const { user, router } = renderApp("/new");
    await screen.findByLabelText("Title");
    await user.click(screen.getByRole("link", { name: "pastely" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/"));
    expect(confirm).not.toHaveBeenCalled();
  });
});

describe("theme", () => {
  it("switches and remembers the theme", async () => {
    listRoutes();
    const { user } = renderApp("/");
    const toggle = await screen.findByRole("button", { name: /Switch to (light|dark) theme/ });
    const wasDark = document.documentElement.classList.contains("dark");
    await user.click(toggle);
    expect(document.documentElement.classList.contains("dark")).toBe(!wasDark);
    expect(window.localStorage.getItem("pastely.theme")).toBe(wasDark ? "light" : "dark");
  });
});
