import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { sessionStore } from "@/shared/session/store";
import { mira, snippetWire, tokensFor } from "@/test/factories";
import { pageOf, routeFetch } from "@/test/fetch-mock";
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

describe("row delete (D-8, D-10)", () => {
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
});
