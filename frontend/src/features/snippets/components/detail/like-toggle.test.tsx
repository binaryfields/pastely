import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { sessionStore } from "@/shared/session/store";
import { mira, snippetWire, tokensFor } from "@/test/factories";
import { json, mockFetch } from "@/test/fetch-mock";
import { renderWithQuery, testQueryClient } from "@/test/render";
import { snippetKeys } from "../../keys";
import { toSnippetDetail } from "../../model";
import { useSnippet } from "../../queries";
import { LikeToggle } from "./like-toggle";

const ID = "V1StGXR8_Z5jdHi6B-myT";

function LikeHarness({ signedIn = true, onRequireSignIn = vi.fn() }) {
  const { data } = useSnippet(ID);
  if (!data) return null;
  return <LikeToggle snippet={data} signedIn={signedIn} onRequireSignIn={onRequireSignIn} onGone={vi.fn()} />;
}

function seeded(overrides: Record<string, unknown> = {}) {
  const queryClient = testQueryClient();
  queryClient.setQueryData(
    snippetKeys.detail(ID),
    toSnippetDetail(snippetWire({ likes: 4, liked: false, ...overrides })),
  );
  return queryClient;
}

describe("LikeToggle", () => {
  it("updates optimistically and keeps the server's answer", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    let release: (response: Response) => void = () => {};
    mockFetch(() => new Promise<Response>((resolve) => (release = resolve)));
    const { user } = renderWithQuery(<LikeHarness />, seeded());
    await user.click(screen.getByRole("button", { name: "Like 4 likes" }));
    const pressed = screen.getByRole("button", { name: "Liked 5 likes" });
    expect(pressed).toHaveAttribute("aria-pressed", "true");
    expect(pressed).toBeDisabled();
    release(json(200, { liked: true }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Liked 5 likes" })).toBeEnabled());
  });

  it("reconciles when another tab already liked it", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    mockFetch(() => json(200, { liked: false }));
    const { user } = renderWithQuery(<LikeHarness />, seeded());
    await user.click(screen.getByRole("button", { name: "Like 4 likes" }));
    expect(await screen.findByRole("button", { name: "Like 4 likes" })).toBeEnabled();
  });

  it("rolls back on failure and never retries", async () => {
    sessionStore.signIn(mira, tokensFor("mira"));
    const { fn } = mockFetch(() => json(500, { error: "internal error" }));
    const { user } = renderWithQuery(<LikeHarness />, seeded());
    await user.click(screen.getByRole("button", { name: "Like 4 likes" }));
    expect(await screen.findByRole("button", { name: "Like 4 likes" })).toBeEnabled();
    expect(fn).toHaveBeenCalledOnce();
  });

  it("sends anonymous visitors to sign in without calling the API", async () => {
    const { fn } = mockFetch();
    const onRequireSignIn = vi.fn();
    const { user } = renderWithQuery(
      <LikeHarness signedIn={false} onRequireSignIn={onRequireSignIn} />,
      seeded(),
    );
    await user.click(screen.getByRole("button", { name: "Like 4 likes" }));
    expect(onRequireSignIn).toHaveBeenCalledOnce();
    expect(fn).not.toHaveBeenCalled();
  });
});
