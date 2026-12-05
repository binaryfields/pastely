import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { sessionStore } from "@/shared/session/store";
import { mira, snippetWire, tokensFor } from "@/test/factories";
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

describe("compact header (G-10)", () => {
  beforeEach(onPhone);

  it("shows an icon-only New button and moves the theme switch into the account menu", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    listRoutes();
    const { user } = renderApp("/");
    expect(await screen.findByRole("link", { name: "New snippet" })).toHaveTextContent("");
    expect(screen.queryByRole("button", { name: /Switch to (light|dark) theme/ })).not.toBeInTheDocument();
    await user.click(await screen.findByRole("button", { name: "Account menu for @mira" }));
    expect(await screen.findByRole("menuitem", { name: /Switch to (light|dark) theme/ })).toBeInTheDocument();
  });

  it("keeps the theme switch visible for anonymous visitors", async () => {
    listRoutes();
    renderApp("/");
    expect(await screen.findByRole("button", { name: /Switch to (light|dark) theme/ })).toBeInTheDocument();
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
