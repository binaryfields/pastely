import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { sessionStore } from "@/shared/session/store";
import { mira, snippetWire, tokensFor } from "@/test/factories";
import { json, pageOf, routeFetch } from "@/test/fetch-mock";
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

describe("leave guard (C-8a)", () => {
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

describe("publish panel and expiry (C-14, C-15, C-16)", () => {
  it("previews the expiry, size and file name, and sends the chosen days", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    const { calls } = routeFetch(
      ["GET", /^\/v1\/snippets$/, (_c, url) => pageOf([], url)],
      ["POST", /^\/v1\/snippets$/, () => json(201, snippetWire({ id: "n1", title: "Hello" }))],
      ["GET", /^\/v1\/users\/mira\/snippets$/, (_c, url) => pageOf([], url)],
    );
    const { user } = renderApp("/new");
    const panel = await screen.findByRole("complementary", { name: "Publish" });
    expect(within(panel).getByText("Public — anyone with the link")).toBeInTheDocument();
    expect(within(panel).getByText(/in 7 days/)).toBeInTheDocument();
    expect(within(panel).getByText("Nothing to save yet")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Title"), "Hello");
    fireEvent.change(screen.getByLabelText("Content"), { target: { value: "a\nbb" } });
    expect(screen.getByText("hello.txt")).toBeInTheDocument();
    expect(within(panel).getByText("4 B · 2 lines")).toBeInTheDocument();
    expect(within(panel).getByText("Saved in this tab")).toBeInTheDocument();

    const group = screen.getByRole("group", { name: "Expires after" });
    expect(within(group).getByRole("radio", { name: "1 week" })).toBeChecked();
    await user.click(within(group).getByRole("radio", { name: "1 month" }));
    expect(within(panel).getByText(/in 30 days/)).toBeInTheDocument();
    // Native radios: arrow keys move and select within the group.
    await user.keyboard("{ArrowRight}");
    expect(within(group).getByRole("radio", { name: "3 months" })).toBeChecked();

    await user.click(within(panel).getByRole("button", { name: "Publish" }));
    await waitFor(() =>
      expect(calls.find((c) => c.method === "POST")?.body).toMatchObject({ expires_at: 90 }),
    );
  });
});

describe("mobile create form (C-17)", () => {
  beforeEach(onPhone);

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
