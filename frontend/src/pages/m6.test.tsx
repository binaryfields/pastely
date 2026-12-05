import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { sessionStore } from "@/shared/session/store";
import { mira, snippetWire, tokensFor } from "@/test/factories";
import { json, pageOf, routeFetch } from "@/test/fetch-mock";
import { renderApp } from "@/test/render";

/** Make the mobile media query (max-width: 639px) match, as on a phone. */
function onPhone() {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: query.includes("max-width: 639px"),
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
}

const today = new Date().toISOString();
const listRoutes = () =>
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

beforeEach(onPhone);

describe("compact header (G-10)", () => {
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

describe("sort chips (D-15)", () => {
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

describe("mobile snippet page (R-14)", () => {
  it("puts actions in a toolbar and an action row, compacts the stats, and wraps by default", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    listRoutes();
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

describe("mobile create form (C-17)", () => {
  it("shows Close, the draft status, and a fixed publish bar with the expiry", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    listRoutes();
    renderApp("/new");
    expect(await screen.findByRole("link", { name: "Close" })).toBeInTheDocument();
    expect(screen.getByText("Empty draft")).toBeInTheDocument();
    expect(screen.queryByRole("complementary", { name: "Publish" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Publish" })).toBeInTheDocument();
    expect(screen.getByText(/^Expires \w{3}, \d{1,2} \w{3}$/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Content"), { target: { value: "echo hi" } });
    expect(await screen.findByText("Draft saved")).toBeInTheDocument();
    expect(screen.getByText("Public · 7 B")).toBeInTheDocument();
  });
});
