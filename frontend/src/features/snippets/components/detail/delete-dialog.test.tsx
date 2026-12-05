import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { sessionStore } from "@/shared/session/store";
import { mira, tokensFor } from "@/test/factories";
import { json, mockFetch } from "@/test/fetch-mock";
import { renderWithQuery } from "@/test/render";
import { DeleteDialog } from "./delete-dialog";

const ID = "V1StGXR8_Z5jdHi6B-myT";

describe("DeleteDialog", () => {
  function renderDialog(onDeleted = vi.fn()) {
    sessionStore.signIn(mira, tokensFor("mira"));
    const result = renderWithQuery(
      <DeleteDialog snippetId={ID} title="useDebounced" onDeleted={onDeleted} onRequireSignIn={vi.fn()} />,
    );
    return { ...result, onDeleted };
  }

  it("asks for confirmation, then deletes", async () => {
    const { calls } = mockFetch(() => new Response(null, { status: 204 }));
    const { user, onDeleted } = renderDialog();
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByRole("alertdialog")).toHaveTextContent("“useDebounced” will be removed for everyone.");
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(onDeleted).toHaveBeenCalledWith({ alreadyGone: false }));
    expect(calls[0]).toMatchObject({ method: "DELETE", url: `/v1/snippets/${ID}` });
  });

  it("treats a 404 as already gone", async () => {
    mockFetch(() => json(404, { error: "snippet not found" }));
    const { user, onDeleted } = renderDialog();
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(onDeleted).toHaveBeenCalledWith({ alreadyGone: true }));
  });

  it("keeps the dialog open with an explanation on 403", async () => {
    mockFetch(() => json(403, { error: "you do not own this snippet" }));
    const { user, onDeleted } = renderDialog();
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("You can only delete your own snippets.");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(onDeleted).not.toHaveBeenCalled();
  });
});
