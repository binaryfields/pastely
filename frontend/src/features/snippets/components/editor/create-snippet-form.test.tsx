import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { sessionStore } from "@/shared/session/store";
import { mira, snippetWire, tokensFor } from "@/test/factories";
import { json, mockFetch, networkError } from "@/test/fetch-mock";
import { renderWithQuery } from "@/test/render";
import { loadDraft } from "../../draft";
import { CreateSnippetForm } from "./create-snippet-form";

function renderForm(props: Partial<React.ComponentProps<typeof CreateSnippetForm>> = {}) {
  sessionStore.signIn(mira, tokensFor("mira"));
  const handlers = { onPublished: vi.fn(), onRequireSignIn: vi.fn(), onDirtyChange: vi.fn() };
  const result = renderWithQuery(
    <CreateSnippetForm initial={null} mySnippetsLink="My snippets" {...handlers} {...props} />,
  );
  return { ...result, ...handlers };
}

async function fillAndPublish(user: ReturnType<typeof renderForm>["user"]) {
  await user.type(screen.getByLabelText("Title"), "Hello");
  fireEvent.change(screen.getByLabelText("Content"), { target: { value: "echo hi" } });
  await user.click(screen.getByRole("button", { name: "Publish" }));
}

describe("CreateSnippetForm", () => {
  it("validates before publishing", async () => {
    const { fn } = mockFetch();
    const { user } = renderForm();
    await user.click(screen.getByRole("button", { name: "Publish" }));
    expect(await screen.findByText("Give your snippet a title.")).toBeInTheDocument();
    expect(screen.getByText("Paste some content.")).toBeInTheDocument();
    expect(fn).not.toHaveBeenCalled();
  });

  it("pauses publishing while offline (G-7)", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    renderForm();
    expect(screen.getByRole("button", { name: "Publish" })).toBeDisabled();
  });

  it("publishes with the expiry as a number of days and clears the draft", async () => {
    const { calls } = mockFetch(() => json(201, snippetWire({ id: "new1", title: "Hello" })));
    const { user, onPublished } = renderForm();
    await fillAndPublish(user);
    await waitFor(() => expect(onPublished).toHaveBeenCalledWith(expect.objectContaining({ id: "new1" }), 7));
    expect(calls[0]?.body).toEqual({
      title: "Hello",
      content: "echo hi",
      language: "plaintext",
      expires_at: 7,
    });
    expect(loadDraft()).toBeNull();
  });

  it("explains the snippet limit on 409", async () => {
    mockFetch(() => json(409, { error: "snippet limit reached" }));
    const { user } = renderForm();
    await fillAndPublish(user);
    expect(await screen.findByRole("alert")).toHaveTextContent("You've reached the limit of 1,000 snippets.");
  });

  it("warns that a failed publish may have gone through and offers to publish anyway", async () => {
    mockFetch(networkError);
    const { user } = renderForm();
    await fillAndPublish(user);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't confirm your snippet was published.",
    );
    expect(screen.getByRole("button", { name: "Publish anyway" })).toBeInTheDocument();
  });

  it("restores a draft, reports it as unpublished, and keeps saving it", async () => {
    const { user, onDirtyChange } = renderForm({
      initial: { title: "Kept", language: "go", expiresInDays: 30, content: "package main" },
    });
    expect(screen.getByLabelText("Title")).toHaveValue("Kept");
    expect(screen.getByLabelText("Content")).toHaveValue("package main");
    expect(onDirtyChange).toHaveBeenLastCalledWith(true);
    await user.type(screen.getByLabelText("Title"), "!");
    await waitFor(() =>
      expect(loadDraft()).toMatchObject({ title: "Kept!", language: "go", expiresInDays: 30 }),
    );
  });

  it("indents with Tab inside the content field", async () => {
    const { user } = renderForm();
    const content = screen.getByLabelText("Content");
    await user.click(content);
    await user.keyboard("a{Tab}b");
    expect(content).toHaveValue("a  b");
  });

  it("hands off to sign-in when the session has ended", async () => {
    const { user, onRequireSignIn } = renderForm();
    sessionStore.signOut();
    mockFetch();
    await fillAndPublish(user);
    await waitFor(() => expect(onRequireSignIn).toHaveBeenCalledWith("expired"));
  });
});
