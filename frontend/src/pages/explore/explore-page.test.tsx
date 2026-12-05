import { screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { snippetWire } from "@/test/factories";
import { pageOf, routeFetch } from "@/test/fetch-mock";
import { onPhone } from "@/test/media";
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

describe("list URL and request (D-2, D-4)", () => {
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

describe("page size (D-11)", () => {
  it("puts the size in the URL and the request, and resets the page", async () => {
    const { calls } = listRoutes();
    const { user, router } = renderApp("/?page=3");
    await screen.findAllByText("Snippet 0");
    await user.click(screen.getAllByRole("button", { name: "50 per page" })[0] as HTMLElement);
    await waitFor(() => expect(router.state.location.search).toEqual({ size: 50 }));
    await waitFor(() =>
      expect(calls.some((c) => new URL(c.url, "http://x").searchParams.get("page_size") === "50")).toBe(true),
    );
  });
});

describe("sort chips (D-15)", () => {
  beforeEach(onPhone);

  it("uses chips with an icon toggle for reverse order", async () => {
    listRoutes();
    const { user, router } = renderApp("/");
    const reverse = await screen.findByRole("button", { name: /^Reverse order/ });
    expect(reverse).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("switch", { name: /Reverse order/ })).not.toBeInTheDocument();
    await user.click(reverse);
    await waitFor(() => expect(router.state.location.search).toEqual({ reverse: true }));
  });
});

describe("states (G-9)", () => {
  it("offers a first step on an empty Explore", async () => {
    routeFetch(["GET", /^\/v1\/snippets$/, (_c, url) => pageOf([], url)]);
    renderApp("/");
    expect(await screen.findByText("Nothing here yet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Paste the first snippet" })).toHaveAttribute("href", "/new");
  });

  it("explains a page past the end", async () => {
    routeFetch([
      "GET",
      /^\/v1\/snippets$/,
      (_c, url) => (url.searchParams.get("page_size") === "100" ? pageOf([], url) : pageOf([], url, 45)),
    ]);
    renderApp("/?page=9");
    expect(await screen.findByText("No snippets on this page")).toBeInTheDocument();
    expect(screen.getByText(/There are 3 pages\./)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to page 1" })).toBeInTheDocument();
  });

  it("recovers from a failed load with Retry", async () => {
    let fail = true;
    routeFetch([
      "GET",
      /^\/v1\/snippets$/,
      (_c, url) => {
        if (fail && url.searchParams.get("page_size") === "20") throw new TypeError("Failed to fetch");
        return pageOf(
          [snippetWire({ id: "a", title: "Back again", created_at: new Date().toISOString() })],
          url,
        );
      },
    ]);
    const { user } = renderApp("/");
    expect(await screen.findByText("Can't reach Pastely")).toBeInTheDocument();
    expect(screen.getByText("Check your connection. Nothing you wrote is lost.")).toBeInTheDocument();
    fail = false;
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("Back again")).toBeInTheDocument();
  });
});
