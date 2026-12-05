import { screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DATA_ELEMENT_ID, resetInitialSnippet } from "@/features/snippets/initial-data";
import { sessionStore } from "@/shared/session/store";
import { mira, snippetWire, tokensFor } from "@/test/factories";
import { json, pageOf, routeFetch } from "@/test/fetch-mock";
import { renderApp } from "@/test/render";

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
