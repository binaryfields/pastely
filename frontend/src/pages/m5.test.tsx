import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { saveDraft } from "@/features/snippets";
import { sessionStore } from "@/shared/session/store";
import { mira, snippetWire, tokensFor } from "@/test/factories";
import { json, pageOf, routeFetch } from "@/test/fetch-mock";
import { renderApp } from "@/test/render";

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

describe("sign-in context (A-10, A-11)", () => {
  it("explains that the draft is kept when publishing needs sign-in", async () => {
    saveDraft({ title: "Kept", language: "go", expiresInDays: 7, content: "x" });
    renderApp("/login?next=%2Fnew");
    expect(await screen.findByText("Sign in to publish. Your draft is kept.")).toBeInTheDocument();
  });

  it("explains an expired session", async () => {
    renderApp("/login?next=%2Fs%2Fabc&reason=expired");
    expect(await screen.findByText("Your session has expired. Sign in to continue.")).toBeInTheDocument();
  });

  it("links an already-registered email to sign-in with the email filled in", async () => {
    routeFetch(["POST", /^\/v1\/auth\/register$/, () => json(409, { error: "email already in use" })]);
    const { user } = renderApp("/register");
    await user.type(await screen.findByLabelText("Email"), "mira@example.com");
    await user.type(screen.getByLabelText("Username"), "mira");
    await user.type(screen.getByLabelText("Password", { selector: "input" }), "correct-horse");
    await user.click(screen.getByRole("button", { name: "Create account" }));
    await user.click(await screen.findByRole("link", { name: "Sign in instead" }));
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveValue("mira@example.com");
    expect(window.location.search).not.toContain("mira");
  });
});

describe("password feedback (A-12)", () => {
  it("counts toward 8 characters and warns near the 72-byte limit", async () => {
    const { user } = renderApp("/register");
    const input = await screen.findByLabelText("Password", { selector: "input" });
    await user.type(input, "abcde");
    expect(screen.getByText("Use at least 8 characters (5 so far).")).toBeInTheDocument();
    await user.type(input, "fgh");
    expect(screen.getByText("Looks good.")).toBeInTheDocument();
    fireEvent.change(input, { target: { value: "é".repeat(31) } });
    expect(screen.getByText("62 of 72 bytes used.")).toBeInTheDocument();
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

  it("shows the expired-snippet page and the 404 page", async () => {
    routeFetch(["GET", /^\/v1\/snippets\/gone$/, () => json(404, { error: "snippet not found" })]);
    renderApp("/s/gone");
    expect(
      await screen.findByRole("heading", { name: "This snippet doesn't exist or has expired" }),
    ).toBeInTheDocument();
  });

  it("shows a 404 for unknown routes", async () => {
    routeFetch();
    renderApp("/nowhere");
    expect(await screen.findByRole("heading", { name: "This page doesn't exist" })).toBeInTheDocument();
  });
});
